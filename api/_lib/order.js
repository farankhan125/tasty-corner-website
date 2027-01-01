// Checks an order from the browser and builds what is saved and sent to the POS.
// Shared by cash orders and card payments.
import { priceLine } from "./menu.js";
import { LIMITS, cartLimitError } from "../../src/data/limits.js";
import { checkDelivery } from "./delivery.js";
import { SERVICE_CHARGE, DELIVERY } from "../../src/data/prices.js";
import { savedAddress } from "./account.js";
import { HOURS, TIME_ZONE } from "../../src/data/hours.js";
import { getOpenStatus } from "../../src/utils/openingHours.js";

const text = (v) => (typeof v === "string" ? v.trim() : "");
const fail = (reason) => {
  throw new Error(`Invalid order: ${reason}`);
};
const euros = (cents) => {
  if (!Number.isInteger(cents) || cents < 0) fail("amount");
  return cents / 100;
};

// Returns a customer message if anything is over its limit, otherwise "".
function limitError(order) {
  const items = Array.isArray(order?.items) ? order.items : [];
  const tooBig = cartLimitError(items.map((line) => line ?? {}));
  if (tooBig) return { status: "too_big", message: tooBig };
  const address = order?.address ?? {};
  const fields = [
    ["Your name", order?.customer?.name, LIMITS.name],
    ["Kitchen notes", order?.notes, LIMITS.notes],
    ["Your address", address.mode === "saved" ? "" : address.street, LIMITS.address],
    ["Your address", address.mode === "saved" ? "" : address.fullAddress, LIMITS.address],
    ["The landmark", address.landmark, LIMITS.landmark],
  ];
  const long = fields.find(([, value, max]) => text(value).length > max);
  if (long) return { status: "too_long", message: `${long[0]} can be up to ${long[2]} characters. Please shorten it.` };
  if (items.some((line) => (line?.modifiers?.length ?? 0) > 40) || text(address.placeId).length > 300) {
    return { status: "too_long", message: "Something in your order is too long. Please check your cart." };
  }
  return "";
}

// Does the job of the n8n "Extract Data" and payload nodes
function toPosOrder(order) {
  if (!["delivery", "collection"].includes(order?.type)) fail("type");
    if (!/^TC-\d{6}-[A-HJ-NP-Z2-9]{4}$/.test(order.orderID)) fail("orderID");
  if (!text(order.customer?.name)) fail("name");
  if (!/^0\d{8,9}$/.test(order.customer?.phone)) fail("phone");
  if (!Array.isArray(order.items) || !order.items.length) fail("items");

  const isDelivery = order.type === "delivery";
  const address = order.address ?? {};
  const usingEircode = isDelivery && address.mode === "eircode";
  const fullAddress = text(usingEircode ? address.fullAddress : address.street);
  if (isDelivery && !fullAddress) fail("address");

  let sum = 0;
  const items = order.items.map((line) => {
    const { id, quantity, price, modifiers = [] } = line ?? {};
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50)
      fail("quantity");
    const real = priceLine(id, modifiers);
    if (!real || real.price !== price) fail("item price or choices");
    sum += real.price * quantity;
    return {
      name: real.name,
      qty: quantity,
      price: euros(real.price),
      ...(real.options.length && { options: real.options }),
    };
  });

  const fee = isDelivery ? order.deliveryFee : 0;
  if (order.serviceCharge !== SERVICE_CHARGE) fail("service charge");
  if (sum !== order.subtotal) fail("subtotal");
  if (isDelivery && sum < DELIVERY.minOrder) fail("minimum order");
  if (order.subtotal + order.serviceCharge + fee !== order.total) fail("total");

  const landmark = isDelivery ? text(address.landmark) : "";
  const kitchen = text(order.notes);
  const notes =
    landmark && kitchen
      ? `${landmark}${/[.!?]$/.test(landmark) ? "" : "."} ${kitchen}`
      : landmark || kitchen;

  return {
    orderId: order.orderID,
    name: text(order.customer.name),
    phone: `+353${order.customer.phone.slice(1)}`,
    type: order.type,
    ...(isDelivery && {
      address: fullAddress,
      eircode: usingEircode
        ? text(address.eircode).replace(/\s/g, "").toUpperCase()
        : "",
    }),
    notes,
    payment: "Cash",
    paid: false,
    items,
    summary: {
      subtotal: euros(order.subtotal),
      ...(isDelivery && { deliveryFee: euros(fee) }),
      serviceCharge: euros(order.serviceCharge),
      discount: 0,
      total: euros(order.total),
    },
  };
}

const reject = (code, error, status) => ({ reject: { code, body: { ok: false, error, status } } });

export async function buildOrder(req) {
  const over = limitError(req.body);
  if (over) {
    return { reject: { code: 400, body: { ok: false, error: over.message, message: over.message, status: over.status } } };
  }
  let posOrder;
  try {
    posOrder = toPosOrder(req.body);
  } catch (error) {
    const changed = /item price|service charge|subtotal|total|minimum/.test(error.message);
    return reject(400, error.message, changed ? "changed" : "invalid");
  }

  // No orders outside opening hours, whatever the browser says
  if (!getOpenStatus(HOURS, TIME_ZONE).isOpen) {
    return reject(409, "We are closed", "closed");
  }

  let distanceKm = null;
  let saved = null; // a saved address, read from the database
  // The server finds the address and works out the fee itself
  if (req.body.type === "delivery") {
    try {
      // A saved address needs no Google lookup
      if (req.body.address?.mode === "saved") {
        saved = await savedAddress(req.headers.authorization, req.body.address.savedId);
      }
      const delivery = req.body.address?.mode === "saved" ? saved : await checkDelivery(req.body.address);
      if (delivery === "verify") return reject(401, "Please verify your number.", "verify");
      const wantsSaved = req.body.address?.mode === "saved";
      // A saved address edited elsewhere must be checked by the customer first.
      if (wantsSaved && (!delivery || delivery.address !== req.body.address.street
          || delivery.fee !== req.body.deliveryFee)) {
        return reject(409, "Saved address changed", "address_changed");
      }
      if (!delivery) return reject(400, "Invalid order: delivery", "address_check");
      if (delivery.fee !== req.body.deliveryFee) {
        return reject(400, "Invalid order: delivery", "fee_changed");
      }
      posOrder.address = delivery.address;
      distanceKm = delivery.km;
    } catch (error) {
      console.error("Delivery check failed", error.message);
      return reject(502, "Delivery check unavailable", "address_check");
    }
  }

  // n8n checks verification and blocks, saves the order and sends it to the POS
  const { address, items, type, deliveryFee } = req.body;
  const isDelivery = type === "delivery";
  if (saved) posOrder.eircode = text(saved.eircode).replace(/\s/g, "").toUpperCase();
  const record = {
    orderRef: posOrder.orderId,
    name: posOrder.name,
    phone: posOrder.phone,
    type,
    address: posOrder.address ?? null,
    eircode: posOrder.eircode ?? "",
    placeId: isDelivery ? text(saved ? saved.placeId : address.placeId) : "",
    landmark: isDelivery ? text(address.landmark) : "",
    notes: text(req.body.notes),
    // ids and choices are kept so the order can be repeated later
    items: items.map((line, i) => ({ id: line.id, modifiers: (line.modifiers ?? []).map((m) => ({
      groupId: String(m.groupId).slice(0, 60), optionId: String(m.optionId).slice(0, 60), quantity: Number(m.quantity),
    })), ...posOrder.items[i] })),
    subtotal: posOrder.summary.subtotal,
    total: posOrder.summary.total,
    distanceKm,
    deliveryFee: isDelivery ? euros(deliveryFee) : 0,
  };

  return { posOrder, record, saved };
}

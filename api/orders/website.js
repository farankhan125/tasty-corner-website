import { priceLine } from "../_lib/menu.js";
import { checkDelivery } from "../_lib/delivery.js";
import { SERVICE_CHARGE, DELIVERY } from "../../src/data/prices.js";
import { savedAddress } from "../_lib/account.js";
import { isVerified } from "../_lib/verified.js";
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

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false });

  const { N8N_CREATE_ORDER_URL, RESTAURANT_API_SECRET } = process.env;
  if (!N8N_CREATE_ORDER_URL || !RESTAURANT_API_SECRET) {
    console.error("Order settings are missing");
    return res.status(500).json({ ok: false, error: "Server not configured" });
  }

  let posOrder;
  try {
    posOrder = toPosOrder(req.body);
  } catch (error) {
    return res.status(400).json({ ok: false, error: error.message });
  }

  // No orders outside opening hours, whatever the browser says
  if (!getOpenStatus(HOURS, TIME_ZONE).isOpen) {
    return res.status(409).json({ ok: false, error: "We are closed" });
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
      if (!delivery || delivery.fee !== req.body.deliveryFee) {
        return res
          .status(400)
          .json({ ok: false, error: "Invalid order: delivery" });
      }
      posOrder.address = delivery.address;
      distanceKm = delivery.km;
    } catch (error) {
      console.error("Delivery check failed", error.message);
      return res
        .status(502)
        .json({ ok: false, error: "Delivery check unavailable" });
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
    items: items.map((line, i) => ({ id: line.id, modifiers: line.modifiers ?? [], ...posOrder.items[i] })),
    subtotal: posOrder.summary.subtotal,
    total: posOrder.summary.total,
    distanceKm,
    deliveryFee: isDelivery ? euros(deliveryFee) : 0,
  };

  try {
    // A different contact number counts only if Supabase confirms it was verified.
    if (await isVerified(req.body.contactToken, posOrder.phone)) record.verifiedPhone = posOrder.phone;

    const response = await fetch(N8N_CREATE_ORDER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-restaurant-key": RESTAURANT_API_SECRET,
        ...(req.headers.authorization && { authorization: req.headers.authorization }),
      },
      body: JSON.stringify({
        record,
        pos: posOrder,
        save: req.body.save === true,
        label: saved ? saved.slot : (req.body.label ?? null),
      }),
      signal: AbortSignal.timeout(28000),
    });
    const data = await response.json();
    if (data.status === "unauthorized") throw new Error("Restaurant secret rejected");
    if (response.ok && data.ok === true) return res.status(200).json({ ok: true });
    console.error("Order not placed", posOrder.orderId, response.status, data.status);
    return res.status(response.ok ? 502 : response.status)
      .json({ ok: false, status: data.status, message: data.message });
  } catch (error) {
    console.error("Order request failed", posOrder.orderId, error.message);
    return res.status(502).json({ ok: false, status: "failed" });
  }
}

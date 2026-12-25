import { priceLine } from "../_lib/menu.js";
import { checkDelivery } from "../_lib/delivery.js";
import { SERVICE_CHARGE, DELIVERY } from "../../src/data/prices.js";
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

  const { POS_API_URL, POS_API_TOKEN } = process.env;
  if (!POS_API_URL || !POS_API_TOKEN) {
    console.error("POS settings are missing");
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

  // The server finds the address and works out the fee itself
  if (req.body.type === "delivery") {
    try {
      const delivery = await checkDelivery(req.body.address);
      if (!delivery || delivery.fee !== req.body.deliveryFee) {
        return res
          .status(400)
          .json({ ok: false, error: "Invalid order: delivery" });
      }
      posOrder.address = delivery.address;
    } catch (error) {
      console.error("Delivery check failed", error.message);
      return res
        .status(502)
        .json({ ok: false, error: "Delivery check unavailable" });
    }
  }

  try {
    const response = await fetch(POS_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${POS_API_TOKEN}`,
      },
      body: JSON.stringify(posOrder),
      signal: AbortSignal.timeout(15000),
    });
    const data = await response.json();
    const result = Array.isArray(data) ? data[0] : data;

    if (!response.ok || result?.ok !== true || result?.confirmed !== true) {
      console.error("POS rejected order", posOrder.orderId, response.status);
      return res.status(502).json({ ok: false, error: "Order not accepted" });
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("POS request failed", posOrder.orderId, error.name);
    return res.status(502).json({ ok: false, error: "POS unavailable" });
  }
}
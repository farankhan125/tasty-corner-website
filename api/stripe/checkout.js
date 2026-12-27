import { validateOrder } from "../_lib/order.js";
import { createCheckout } from "../_lib/stripe/checkout.mjs";

const REQUIRED = ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "STRIPE_ACCOUNT_ID", "SITE_URL", "POS_API_URL", "POS_API_TOKEN"];
const cents = (euros) => Math.round(euros * 100);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false });

  // Never take money if the order could not be delivered to the POS afterwards
  const missing = REQUIRED.filter((name) => !process.env[name]);
  if (missing.length) {
    console.error("Missing settings:", missing.join(", "));
    return res.status(500).json({ ok: false, error: "Server not configured" });
  }

  const { posOrder, status, error } = await validateOrder(req.body);
  if (error) return res.status(status).json({ ok: false, error });

  // Stripe carries the order (no database yet): 500 characters per metadata value
  const json = JSON.stringify({ ...posOrder, payment: "Card", paid: true });
  const chunks = json.match(/[\s\S]{1,500}/g);
  if (chunks.length > 40) return res.status(400).json({ ok: false, error: "Order too large to pay online" });

  const items = posOrder.items.map((i) => ({ name: i.name, priceCents: cents(i.price), quantity: i.qty }));
  const fee = posOrder.summary.deliveryFee;
  if (fee) items.push({ name: "Delivery", priceCents: cents(fee), quantity: 1 });
  // createCheckout adds the 0.79 service fee itself

  try {
    const url = await createCheckout(
      {
        id: posOrder.orderId,
        items,
        metadata: Object.fromEntries(chunks.map((part, n) => [`order_${n}`, part])),
      },
      process.env.STRIPE_ACCOUNT_ID,
    );
    return res.status(200).json({ ok: true, url });
  } catch (err) {
    console.error("Stripe checkout failed", posOrder.orderId, err.message);
    return res.status(502).json({ ok: false, error: "Payment unavailable" });
  }
}

import { buildOrder } from "../_lib/order.js";
import { isVerified } from "../_lib/verified.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false });

  const { N8N_CASH_ORDER_URL, RESTAURANT_API_SECRET } = process.env;
  if (!N8N_CASH_ORDER_URL || !RESTAURANT_API_SECRET) {
    console.error("Order settings are missing");
    return res.status(500).json({ ok: false, error: "Server not configured" });
  }

  const { reject, posOrder, record, saved } = await buildOrder(req);
  if (reject) return res.status(reject.code).json(reject.body);

  try {
    // A different contact number counts only if Supabase confirms it was verified.
    if (await isVerified(req.body.contactToken, posOrder.phone)) record.verifiedPhone = posOrder.phone;

    const response = await fetch(N8N_CASH_ORDER_URL, {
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
    // n8n may or may not have sent it
    return res.status(502).json({ ok: false, status: "unconfirmed" });
  }
}

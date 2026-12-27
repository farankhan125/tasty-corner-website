import { validateOrder, sendToPos } from "../_lib/order.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false });

  if (!process.env.POS_API_URL || !process.env.POS_API_TOKEN) {
    console.error("POS settings are missing");
    return res.status(500).json({ ok: false, error: "Server not configured" });
  }

  const { posOrder, status, error } = await validateOrder(req.body);
  if (error) return res.status(status).json({ ok: false, error });

  if (!(await sendToPos(posOrder))) {
    return res.status(502).json({ ok: false, error: "Order not accepted" });
  }
  return res.status(200).json({ ok: true });
}

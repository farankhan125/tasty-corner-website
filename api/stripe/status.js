// What the payment page asks: was it paid, and has the POS accepted the order?
import Stripe from 'stripe';
import { cardFlow } from '../_lib/cardFlow.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const sessionId = String(req.query.session_id ?? '');
  if (!/^cs_[\w]{10,200}$/.test(sessionId)) return res.status(400).json({ ok: false });

  try {
    const session = await new Stripe(process.env.STRIPE_SECRET_KEY).checkout.sessions.retrieve(sessionId);
    const paid = session.status === 'complete' && session.payment_status === 'paid';
    let order = null;
    if (paid) {
      const found = await cardFlow('status', { sessionId }).catch(() => null);
      if (found?.ok) order = found.body.order; // awaiting_payment, sending, sent or failed
    }
    res.status(200).json({
      ok: true,
      paid,
      expired: session.status === 'expired',
      order,
      orderRef: session.metadata?.orderRef,
    });
  } catch (error) {
    console.error('Payment status failed', error.message);
    res.status(502).json({ ok: false });
  }
}

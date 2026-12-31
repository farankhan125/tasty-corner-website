// Saves a card order as "awaiting payment", then opens a Stripe Checkout Session for it.
// Nothing reaches the POS until the webhook says the money arrived.
import Stripe from 'stripe';
import { cardFlow } from '../_lib/cardFlow.js';
import { buildOrder } from '../_lib/order.js';
import { isVerified } from '../_lib/verified.js';

const EXPIRES_SECONDS = 31 * 60; // Stripe's minimum is 30 minutes

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const { reject, posOrder, record, saved } = await buildOrder(req);
  if (reject) return res.status(reject.code).json(reject.body);

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    if (await isVerified(req.body.contactToken, posOrder.phone)) record.verifiedPhone = posOrder.phone;

    const created = await cardFlow('create', {
      record,
      pos: { ...posOrder, payment: 'Card', paid: true }, // only sent after payment
      save: req.body.save === true,
      label: saved ? saved.slot : (req.body.label ?? null),
    }, req.headers.authorization);
    if (!created.ok) {
      return res.status(created.status)
        .json({ ok: false, status: created.body.status, message: created.body.message });
    }

    // A retry of the same order closes its old payment page, so it can't be paid twice.
    const { previousSession } = created.body;
    if (previousSession) {
      const old = await stripe.checkout.sessions.retrieve(previousSession);
      if (old.status === 'complete') return res.status(409).json({ ok: false, status: 'already_paid' });
      if (old.status === 'open') await stripe.checkout.sessions.expire(previousSession);
    }

    const origin = `${req.headers['x-forwarded-proto'] ?? 'http'}://${req.headers.host}`;
    const session = await stripe.checkout.sessions.create({
      ui_mode: 'elements',
      mode: 'payment',
      line_items: [{
        quantity: 1,
        price_data: {
          currency: 'eur',
          unit_amount: req.body.total, // checked against the menu in buildOrder
          product_data: { name: `The Tasty Corner order ${posOrder.orderId}` },
        },
      }],
      client_reference_id: posOrder.orderId,
      metadata: { orderRef: posOrder.orderId },
      payment_intent_data: { metadata: { orderRef: posOrder.orderId } },
      expires_at: Math.floor(Date.now() / 1000) + EXPIRES_SECONDS,
      return_url: `${origin}/payment?session_id={CHECKOUT_SESSION_ID}`,
    });

    const linked = await cardFlow('session', { orderRef: posOrder.orderId, sessionId: session.id });
    if (!linked.ok) throw new Error('Session was not saved');

    res.status(200).json({ ok: true, clientSecret: session.client_secret, sessionId: session.id });
  } catch (error) {
    console.error('Card checkout failed', posOrder.orderId, error.message);
    res.status(502).json({ ok: false, status: 'failed' });
  }
}

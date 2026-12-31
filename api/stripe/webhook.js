// Stripe calls this after a payment. It marks the order paid and sends it to the POS, once.
import Stripe from 'stripe';
import { cardFlow } from '../_lib/cardFlow.js';

const PAID_EVENTS = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'];
const reply = (status, body) => Response.json(body, { status });

// The Request form keeps the raw body, which the signature check needs.
export async function POST(request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      await request.text(),
      request.headers.get('stripe-signature'),
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (error) {
    console.error('Webhook signature rejected', error.message);
    return reply(400, { ok: false });
  }

  const session = event.data.object;
  const orderRef = session.metadata?.orderRef;
  if (!PAID_EVENTS.includes(event.type) || session.payment_status !== 'paid' || !orderRef) {
    return reply(200, { ok: true });
  }

  try {
    const result = await cardFlow('paid', {
      orderRef,
      sessionId: session.id,
      paymentId: String(session.payment_intent ?? ''),
      amount: session.amount_total,
    });
    // A POS failure comes back as ok: staff sort it, and Stripe must not resend it.
    if (result.ok) return reply(200, { ok: true });
    console.error('Paid order not accepted', orderRef, result.status, result.body.status);
  } catch (error) {
    console.error('Paid order failed', orderRef, error.message);
  }
  return reply(502, { ok: false }); // Stripe tries again later
}

// Tells your website when an order has really been paid.
// Runs on the SERVER only. Needs: npm install stripe
//
// Environment variables:
//   STRIPE_SECRET_KEY       same key as checkout.mjs
//   STRIPE_WEBHOOK_SECRET   "whsec_...", shown when the webhook endpoint is created
//
// rawBody must be the untouched request body (Buffer or string). If a framework has
// already parsed it as JSON, the signature check fails.

import Stripe from "stripe";

// handlers: your own functions. Each may be called more than once for the same
// event, so make them safe to repeat (e.g. only update an order that is not paid yet).
//   onPaid({ orderId, restaurantAccountId, amountCents, paymentIntentId })
//   onRefunded({ restaurantAccountId, paymentIntentId, refundedCents })
//   onDispute({ restaurantAccountId, paymentIntentId, amountCents, reason })
export async function handleStripeWebhook(rawBody, signature, handlers) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return { status: 400, body: "Bad signature" };
  }

  const o = event.data.object;
  const restaurantAccountId = event.account; // the connected account it happened on

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      if (o.payment_status === "paid") {
        await handlers.onPaid({
          orderId: o.metadata?.order_id,
          restaurantAccountId,
          amountCents: o.amount_total,
          paymentIntentId: o.payment_intent,
          metadata: o.metadata,
        });
      }
      break;
    case "charge.refunded":
      await handlers.onRefunded?.({
        restaurantAccountId,
        paymentIntentId: o.payment_intent,
        refundedCents: o.amount_refunded,
      });
      break;
    case "charge.dispute.created":
      await handlers.onDispute?.({
        restaurantAccountId,
        paymentIntentId: o.payment_intent,
        amountCents: o.amount,
        reason: o.reason,
      });
      break;
  }

  // If a handler throws, let it: a 5xx answer makes Stripe send the event again.
  return { status: 200, body: "ok" };
}

import Stripe from "stripe";
import { sendToPos } from "../_lib/order.js";
import { handleStripeWebhook } from "../_lib/stripe/webhook.mjs";

async function onPaid({ restaurantAccountId, amountCents, paymentIntentId, metadata }) {
  if (restaurantAccountId !== process.env.STRIPE_ACCOUNT_ID || !metadata?.order_0) return;

  let json = "";
  for (let n = 0; metadata[`order_${n}`]; n += 1) json += metadata[`order_${n}`];
  const posOrder = JSON.parse(json);
  if (Math.round(posOrder.summary.total * 100) !== amountCents) {
    console.error("Paid amount does not match order", posOrder.orderId);
    return;
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const options = { stripeAccount: restaurantAccountId };
  const intent = await stripe.paymentIntents.retrieve(paymentIntentId, {}, options);
  if (intent.metadata.pos_sent) return; // Stripe repeated the event

  // Throwing gives a 500, so Stripe tries again later
  if (!(await sendToPos(posOrder))) throw new Error("POS did not accept the order");
  await stripe.paymentIntents.update(paymentIntentId, { metadata: { pos_sent: "1" } }, options);
}

// Web-style handler: gives the untouched body needed for the signature check
export async function POST(request) {
  const result = await handleStripeWebhook(
    await request.text(),
    request.headers.get("stripe-signature"),
    { onPaid },
  );
  return new Response(result.body, { status: result.status });
}

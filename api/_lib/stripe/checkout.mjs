// Creates a Stripe Checkout page for one website order.
// Runs on the SERVER only. Needs: npm install stripe
//
// Environment variables:
//   STRIPE_SECRET_KEY   secret key of the CallAutomate PLATFORM account
//                       (use the sandbox key while testing)
//   SITE_URL            e.g. https://tastycorner.ie

// All amounts are in cents.
export const SERVICE_FEE = 79; // paid by the diner, shown as its own line

const FEE_RATE = 0.027; // CallAutomate collects 2.7% + 0.79 on every order
const FEE_FIXED = 79;

// CallAutomate pays Stripe's own fee out of this. The restaurant's account must be
// created with "Who pays Stripe fees" = Platform, otherwise Stripe's fee is taken
// from the restaurant on top.
export function applicationFee(total) {
  return Math.round(total * FEE_RATE + FEE_FIXED);
}

// order: { id, items: [{ name, priceCents, quantity }] }
//   Load the prices from your own database. Never trust prices sent by the browser.
// restaurantAccountId: the restaurant's connected account, "acct_..."
export async function createCheckout(order, restaurantAccountId) {
  if (!order.items?.length) throw new Error("Order has no items");
  for (const i of order.items) {
    if (!Number.isInteger(i.priceCents) || i.priceCents < 0) throw new Error("Bad price");
    if (!Number.isInteger(i.quantity) || i.quantity < 1) throw new Error("Bad quantity");
  }

  const food = order.items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
  const total = food + SERVICE_FEE;

  const line = (name, unit_amount, quantity) => ({
    quantity,
    price_data: { currency: "eur", unit_amount, product_data: { name } },
  });

  const { default: Stripe } = await import("stripe");
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      // Payment methods are chosen in the Stripe Dashboard, not here (Stripe rejects
      // payment_method_types now). Turn off Klarna etc. there: they can cost
      // more than 2.7%, and CallAutomate would pay the difference.
      line_items: [
        ...order.items.map((i) => line(i.name, i.priceCents, i.quantity)),
        line("Service fee", SERVICE_FEE, 1),
      ],
      payment_intent_data: {
        application_fee_amount: applicationFee(total),
        metadata: { order_id: String(order.id) },
      },
      metadata: { ...order.metadata, order_id: String(order.id) },
      success_url: `${process.env.SITE_URL}/order/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.SITE_URL}/checkout`,
    },
    {
      stripeAccount: restaurantAccountId, // direct charge on the restaurant
      idempotencyKey: `checkout-${order.id}-${total}`, // a double click makes one page
    }
  );

  return session.url; // send the customer here
}

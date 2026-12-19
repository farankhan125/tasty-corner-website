// There is no backend yet, so this only simulates placing an order: the restaurant does NOT
// receive anything. Replace the body with a real request when a backend exists, for example:
//
//   const response = await fetch('/api/orders', {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify(order),
//   });
//   if (!response.ok) throw new Error('Order failed');
//   return response.json(); // { orderNumber }
//
// Card details are never part of `order`. For online payments, a payment gateway (Stripe, PayFast,
// etc.) should collect the card on its own hosted fields and give the backend a payment token.
export async function submitOrder(order) {
  void order;
  await new Promise((resolve) => setTimeout(resolve, 900));
  return { orderNumber: `TC-${Math.floor(10000 + Math.random() * 90000)}` };
}




// const WEBHOOK_URL = 'https://n8n-dev.callautomate.ai/webhook/tasty-corner-website';

// export async function submitOrder(order) {
//   const response = await fetch(WEBHOOK_URL, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify(order),
//   });

//   if (!response.ok) {
//     throw new Error(`Order request failed (${response.status}).`);
//   }

//   const result = await response.json();
//   if (typeof result?.orderNumber !== 'string' || !result.orderNumber.trim()) {
//     throw new Error('Webhook response did not include an order number.');
//   }

//   return { orderNumber: result.orderNumber };
// }
// Sends the checkout order to our own server function, which forwards it to the POS.
// The POS token stays on the server.
const WEBHOOK_URL = '/api/orders/website';
const TIMEOUT_MS = 35000; // longer than the function's lookups and POS timeout
const PENDING_KEY = 'tasty-corner-pending-order';
const KEEP_MS = 60 * 60 * 1000; // a retry within an hour keeps its ID

// 32 characters, without the easily confused I, O, 0 and 1
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// For example TC-261225-7KQ4: Irish date, then 4 random characters
function newOrderId() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Dublin', year: '2-digit', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const get = (type) => parts.find((p) => p.type === type).value;
  const random = Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => CHARS[n % 32]).join('');
  return `TC-${get('year')}${get('month')}${get('day')}-${random}`;
}

// The last failed attempt, saved so a page refresh doesn't lose its ID
function loadPending() {
  try {
    const saved = JSON.parse(localStorage.getItem(PENDING_KEY));
    return saved && Date.now() - saved.time < KEEP_MS ? saved : null;
  } catch {
    return null;
  }
}

function savePending(value) {
  try {
    if (value) localStorage.setItem(PENDING_KEY, JSON.stringify(value));
    else localStorage.removeItem(PENDING_KEY);
  } catch {
    // Storage can be unavailable. Ordering still works.
  }
}

async function postOrder(url, order) {
  // placedAt changes on every click, so it doesn't count as a change to the order.
  const signature = JSON.stringify({ ...order, placedAt: undefined });
  let pending = loadPending();
  if (pending?.signature !== signature) {
    pending = { signature, orderID: newOrderId(), time: Date.now() };
    savePending(pending);
  }
  const { orderID } = pending;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderID, ...order }), // card details are never in `order`
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Order failed (${response.status})`);
  // The function confirms the POS accepted it.
  const result = await response.json();
  if (result.ok !== true) throw new Error('Order failed');

  return { orderID, result };
}

export function clearPendingOrder() {
  savePending(null);
}

export async function submitOrder(order) {
  const { orderID } = await postOrder(WEBHOOK_URL, order);
  clearPendingOrder();
  return { orderNumber: orderID };
}

// Returns the Stripe payment page. The order ID is kept until payment succeeds.
export async function startCardPayment(order) {
  const { result } = await postOrder('/api/stripe/checkout', order);
  return result.url;
}
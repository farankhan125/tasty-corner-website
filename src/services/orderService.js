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

export function getOrderId(order) {
  // placedAt changes on every click, so it doesn't count as a change to the order.
  const signature = JSON.stringify({ ...order, placedAt: undefined });
  let pending = loadPending();
  if (pending?.signature !== signature) {
    pending = { signature, orderID: newOrderId(), time: Date.now() };
    savePending(pending);
  }
  return pending.orderID;
}

// After a successful order, the same basket counts as a new one.
export const clearOrderId = () => savePending(null);

export async function submitOrder(order, { token, save, label, contactToken } = {}) {
  const orderID = getOrderId(order);

  const unconfirmed = () => Object.assign(new Error('Order unconfirmed'), { status: 'unconfirmed' });
  // The kitchen may already have this exact order, so it isn't sent again.
  if (loadPending()?.blocked) throw unconfirmed();
  const block = () => savePending({ ...loadPending(), blocked: true });

  const response = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify({ orderID, ...order, save, label, contactToken }), // card details are never in `order`
    signal: AbortSignal.timeout(TIMEOUT_MS),
  }).catch(() => {
    block();
    throw unconfirmed();
  });

  // The function confirms the POS accepted it.
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.ok !== true) {
    const error = new Error(`Order failed (${response.status})`);
    error.status = result.status;
    error.customerMessage = result.message;
    if (result.status === 'unconfirmed') block();
    throw error;
  }

  clearOrderId();
  return { orderNumber: orderID };
}
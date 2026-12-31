// Card payments. The unfinished payment is kept for this tab only, so a bank redirect can return to it.
import { getOrderId } from './orderService';

const KEY = 'tasty-corner-payment';
const TIMEOUT_MS = 35000;

export function loadPayment() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function clearPayment() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Storage can be unavailable.
  }
}

// The server checks the order and opens a Stripe Checkout Session for it.
export async function startCardPayment(order, { token, save, label, contactToken } = {}) {
  const orderNumber = getOrderId(order);
  const response = await fetch('/api/stripe/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify({ orderID: orderNumber, ...order, save, label, contactToken }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.ok !== true) {
    const error = new Error(`Payment could not start (${response.status})`);
    error.status = result.status;
    error.customerMessage = result.message;
    throw error;
  }
  const { clientSecret, sessionId } = result;
  sessionStorage.setItem(KEY, JSON.stringify({ clientSecret, sessionId, save, order: { ...order, orderNumber } }));
}

const getJson = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
};

export const getPaymentStatus = (sessionId) =>
  getJson(`/api/stripe/status?session_id=${encodeURIComponent(sessionId)}`);

export const getShopOpen = () => getJson('/api/stripe/can-pay');

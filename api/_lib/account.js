import { DELIVERY } from '../../src/data/prices.js';

// The logged-in customer's account, from n8n.
export async function fetchAccount(authorization) {
  const response = await fetch(process.env.N8N_CUSTOMER_LOGIN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-restaurant-key': process.env.RESTAURANT_API_SECRET,
      authorization,
    },
    body: '{}',
    signal: AbortSignal.timeout(8000),
  });
  return { ok: response.ok, status: response.status, body: await response.json() };
}

// Reads one saved address. The browser only sends its id; the distance comes from
// the database and today's rates are applied.
export async function savedAddress(authorization, id) {
  if (!authorization) return null;
  const account = await fetchAccount(authorization);
  if (account.status === 401) return 'verify';
  if (!account.ok) throw new Error(`Saved address lookup failed (${account.status})`);
  const found = account.body.addresses?.find((a) => a.id === id);
  if (!found) return null;
  const km = Number(found.distanceKm);
  if (!(km <= DELIVERY.maxKm)) return null;
  return { ...found, km, fee: DELIVERY.baseFee + Math.max(0, km - DELIVERY.baseKm) * DELIVERY.extraPerKm };
}

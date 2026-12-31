// Changes the logged-in customer's name or saved addresses.
// Distances are always worked out here, never taken from the browser.
import { fetchAccount } from './_lib/account.js';
import { verifiedLogin } from './_lib/verified.js';
import { checkDelivery } from './_lib/delivery.js';

const text = (value, max) => String(value ?? '').trim().slice(0, max);
const INVALID = { message: 'Please check your details.' };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { authorization } = req.headers;
  if (!authorization) return res.status(401).json({ message: 'Please log in again.' });

  const { action, data = {} } = req.body ?? {};
  try {
    let change;
    if (action === 'orders' || action === 'delete_account') change = {};
    else if (action === 'move') {
      const login = await verifiedLogin(data.newToken);
      if (!login) return res.status(401).json({ message: 'Please verify the new number again.' });
      change = { userId: login.id, phone: login.phone };
    }
    else if (action === 'rename') change = { name: text(data.name, 60) };
    else if (action === 'delete_address') change = { id: text(data.id, 40) };
    else if (action === 'save_address' && ['home', 'work', 'other'].includes(data.slot)) {
      // Check the login first, so strangers can't run up lookup costs.
      const account = await fetchAccount(authorization);
      if (!account.ok) return res.status(account.status).json(account.body);
      const address = data.address ?? {};
      const found = await checkDelivery(address);
      if (!found) return res.status(400).json({ message: 'We can’t deliver to that address.' });
      change = {
        slot: data.slot,
        address: found.address,
        eircode: address.mode === 'eircode' ? text(address.eircode, 10).replace(/\s/g, '').toUpperCase() : '',
        placeId: address.mode === 'eircode' ? '' : text(address.placeId, 300),
        landmark: text(data.landmark, 200),
        distanceKm: found.km,
        deliveryFee: found.fee / 100, // stored in euros
      };
    } else return res.status(400).json(INVALID);

    const response = await fetch(process.env.N8N_ACCOUNT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-restaurant-key': process.env.RESTAURANT_API_SECRET,
        authorization,
      },
      body: JSON.stringify({ action, data: change }),
      signal: AbortSignal.timeout(12000),
    });
    const body = await response.json();
    if (body.status === 'unauthorized') throw new Error('Restaurant secret rejected');
    res.status(response.status).json(body);
  } catch (error) {
    console.error('Account update failed:', error.message);
    res.status(502).json({ message: 'That didn’t save. Please try again.' });
  }
}

import { DELIVERY } from '../../src/data/prices.js';

const ORIGIN = 'Hot Shots, Inner Relief Road, Knockauncourt/Powerstown Area, Clonmel, E91F7Y0';

async function getJson(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`Lookup failed (${response.status})`);
  return response.json();
}

async function fromPlace(placeId) {
  if (!/^[\w-]{10,300}$/.test(placeId ?? '')) return null;
  const place = await getJson(`https://places.googleapis.com/v1/places/${placeId}`, {
    headers: { 'X-Goog-Api-Key': process.env.GOOGLE_API_KEY, 'X-Goog-FieldMask': 'location,formattedAddress' },
  });
  return place.location && { address: place.formattedAddress, location: place.location };
}

async function fromEircode(eircode, chosen) {
  const data = await getJson(
    `https://webservices.data-8.co.uk/Eircode/GetFullAddress.json?key=${encodeURIComponent(process.env.DATA8_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ licence: 'WebClick', eircode, options: { ReturnResultCount: true, PreferredLanguage: 'en' } }),
    },
  );
  if (!data.Status?.Success) throw new Error('Data8 lookup failed');
  const results = data.Results ?? [];
  const address = results.map((r) => r.Address.Lines.filter(Boolean).join(', ')).find((a) => a === chosen);
  const point = results[0]?.RawAddress?.Location;
  if (!address || !point?.Latitude || !point?.Longitude) return null;
  return { address, location: { latitude: point.Latitude, longitude: point.Longitude } };
}

// Returns { address, fee }, or null if the address is unknown or out of range
export async function checkDelivery(address) {
  const found = address.mode === 'eircode'
    ? await fromEircode(address.eircode, address.fullAddress)
    : await fromPlace(address.placeId);
  if (!found) return null;

  const data = await getJson('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': process.env.GOOGLE_API_KEY,
      'X-Goog-FieldMask': 'routes.distanceMeters',
    },
    body: JSON.stringify({
      origin: { address: ORIGIN },
      destination: { location: { latLng: found.location } },
      travelMode: 'DRIVE',
    }),
  });
  const meters = data.routes?.[0]?.distanceMeters;
  if (meters === undefined) return null;
  const km = Math.max(1, Math.ceil(meters / 1000));
  if (km > DELIVERY.maxKm) return null;
  return { address: found.address, km, fee: DELIVERY.baseFee + Math.max(0, km - DELIVERY.baseKm) * DELIVERY.extraPerKm };
}
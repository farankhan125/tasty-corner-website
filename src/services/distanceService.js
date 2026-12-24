const cache = new Map(); // one lookup per destination

export async function getDrivingDistance(destination, { signal } = {}) {
  const key = `${destination.latitude},${destination.longitude}`;
  if (cache.has(key)) return cache.get(key);

  const response = await fetch('/api/distance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(destination),
    signal,
  });

  if (!response.ok)
    throw new Error(`Distance lookup failed (${response.status})`);
  const data = await response.json();
  const meters = data.routes?.[0]?.distanceMeters;
  if (meters === undefined) throw new Error('No route found');

  cache.set(key, meters);
  return meters;
}
// Turns the customer's coordinates into a few nearby addresses (Google Geocoding API).
const TYPES = ['street_address', 'premise', 'subpremise', 'establishment', 'point_of_interest', 'route'];

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const lat = Number(req.body?.latitude);
  const lng = Number(req.body?.longitude);
  // Ireland only
  if (!(lat > 51 && lat < 56 && lng > -11 && lng < -5)) {
    return res.status(200).json({ outsideArea: true, places: [] });
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${process.env.GOOGLE_API_KEY}`,
      { signal: AbortSignal.timeout(10000) },
    );
    const data = await response.json();
    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      console.error('Google geocode:', data.status, data.error_message);
      return res.status(502).json({ error: 'Lookup failed' });
    }
    const seen = new Set();
    const places = (data.results ?? [])
      .filter((r) => r.types.some((type) => TYPES.includes(type)))
      .filter((r) => !seen.has(r.formatted_address) && seen.add(r.formatted_address))
      .slice(0, 4)
      .map((r) => ({
        placeId: r.place_id,
        text: r.formatted_address,
        location: { latitude: r.geometry.location.lat, longitude: r.geometry.location.lng },
      }));
    res.status(200).json({ places });
  } catch (error) {
    console.error('Google request failed', error.name);
    res.status(502).json({ error: 'Lookup failed' });
  }
}

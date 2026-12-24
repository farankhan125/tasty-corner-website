const CLONMEL = { latitude: 52.355, longitude: -7.704 };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const input = String(req.body?.input ?? '').trim();
  const sessionToken = String(req.body?.sessionToken ?? '');
  if (input.length < 5 || input.length > 120 || !/^[\w-]{1,36}$/.test(sessionToken)) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  try {
    const response = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': process.env.GOOGLE_API_KEY,
        'X-Goog-FieldMask': 'suggestions.placePrediction.placeId,suggestions.placePrediction.text.text',
      },
      body: JSON.stringify({
        input,
        sessionToken,
        includedRegionCodes: ['ie'],
        locationBias: { circle: { center: CLONMEL, radius: 30000 } },
      }),
      signal: AbortSignal.timeout(10000),
    });
    const data = await response.json();
    if (!response.ok) console.error('Google suggestions:', data.error?.message);
    res.status(response.status).json(response.ok ? data : { error: 'Lookup failed' });
  } catch (error) {
    console.error('Google request failed', error.name);
    res.status(502).json({ error: 'Lookup failed' });
  }
}
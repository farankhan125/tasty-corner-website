export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  const placeId = String(req.query.placeId ?? '');
  const sessionToken = String(req.query.sessionToken ?? '');
  if (!/^[\w-]{10,300}$/.test(placeId) || !/^[\w-]{0,36}$/.test(sessionToken)) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  try {
    const response = await fetch(
      `https://places.googleapis.com/v1/places/${placeId}?sessionToken=${sessionToken}`,
      {
        headers: {
          'X-Goog-Api-Key': process.env.GOOGLE_API_KEY,
          'X-Goog-FieldMask': 'location',
        },
        signal: AbortSignal.timeout(10000),
      },
    );
    const data = await response.json();
    if (!response.ok) console.error('Google place:', data.error?.message);
    res.status(response.status).json(response.ok ? data : { error: 'Lookup failed' });
  } catch (error) {
    console.error('Google request failed', error.name);
    res.status(502).json({ error: 'Lookup failed' });
  }
}
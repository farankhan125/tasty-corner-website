const ORIGIN = 'Hot Shots, Inner Relief Road, Knockauncourt/Powerstown Area, Clonmel, E91F7Y0';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const latitude = Number(req.body?.latitude);
  const longitude = Number(req.body?.longitude);
  // Only accept points in and around Ireland
  if (!(latitude > 51 && latitude < 56 && longitude > -11 && longitude < -5)) {
    return res.status(400).json({ error: 'Invalid location' });
  }

  try {
    const response = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': process.env.GOOGLE_API_KEY,
        'X-Goog-FieldMask': 'routes.distanceMeters',
      },
      body: JSON.stringify({
        origin: { address: ORIGIN },
        destination: { location: { latLng: { latitude, longitude } } },
        travelMode: 'DRIVE',
      }),
      signal: AbortSignal.timeout(10000),
    });
    const data = await response.json();
    if (!response.ok) console.error('Google routes:', data.error?.message);
    res.status(response.status).json(response.ok ? data : { error: 'Lookup failed' });
  } catch (error) {
    console.error('Google request failed', error.name);
    res.status(502).json({ error: 'Lookup failed' });
  }
}
// Saves the logged-in customer and checks they aren't blocked (through n8n).
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const authorization = req.headers.authorization;
  if (!authorization) return res.status(401).json({ message: 'Please log in again.' });

  try {
    const response = await fetch(process.env.N8N_CUSTOMER_LOGIN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-restaurant-key': process.env.RESTAURANT_API_SECRET,
        authorization,
      },
      body: JSON.stringify({ create: req.body?.create === true }),
      signal: AbortSignal.timeout(12000),
    });
    const data = await response.json();
    if (data.status === 'unauthorized') throw new Error('Restaurant secret rejected');
    res.status(response.status).json(data);
  } catch (error) {
    console.error('Customer login failed:', error.message);
    res.status(502).json({ message: 'Something went wrong. Please try again.' });
  }
}

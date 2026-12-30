// Asks the central service (n8n) whether this number may receive a code.
// The restaurant secret stays on the server.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const phone = String(req.body?.phone ?? '');
  // Irish mobiles (text) and landlines (voice call)
  if (!/^\+353(8[35679]\d{7}|[1245679]\d{6,8})$/.test(phone)) {
    return res.status(400).json({ message: 'Enter an Irish phone number.' });
  }

  try {
    const response = await fetch(process.env.N8N_REQUEST_OTP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-restaurant-key': process.env.RESTAURANT_API_SECRET,
      },
      body: JSON.stringify({ phone, channel: req.body.channel === 'voice' ? 'voice' : 'sms' }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await response.json();
    // A wrong secret is our fault, so the customer only sees a general message.
    if (response.status === 401) throw new Error('Restaurant secret rejected');
    res.status(response.status).json({ message: data.message });
  } catch (error) {
    console.error('Request code failed:', error.message);
    res.status(502).json({ message: 'We couldn’t send a code. Please try again.' });
  }
}

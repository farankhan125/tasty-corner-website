const PATTERN = /^(D6W|[ACDEFHKNPRTVWXY]\d{2})\s?[0-9ACDEFHKNPRTVWXY]{4}$/i;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const eircode = String(req.body?.eircode ?? '').trim();
  if (!PATTERN.test(eircode)) return res.status(400).json({ error: 'Invalid Eircode' });

  try {
    const response = await fetch(
      `https://webservices.data-8.co.uk/Eircode/GetFullAddress.json?key=${encodeURIComponent(process.env.DATA8_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          licence: 'WebClick',
          eircode,
          options: { ReturnResultCount: true, PreferredLanguage: 'en' },
        }),
        signal: AbortSignal.timeout(10000),
      },
    );
    res.status(response.status).json(await response.json());
  } catch (error) {
    console.error('Data8 request failed', error.name);
    res.status(502).json({ error: 'Lookup failed' });
  }
}
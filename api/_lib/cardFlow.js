// Every card order step goes through one n8n workflow.
export async function cardFlow(action, data, authorization) {
  const response = await fetch(process.env.N8N_CARD_ORDER_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-restaurant-key': process.env.RESTAURANT_API_SECRET,
      ...(authorization && { authorization }),
    },
    body: JSON.stringify({ action, data }),
    signal: AbortSignal.timeout(28000),
  });
  const body = await response.json();
  if (body.status === 'unauthorized') throw new Error('Restaurant secret rejected');
  return { ok: response.ok, status: response.status, body };
}

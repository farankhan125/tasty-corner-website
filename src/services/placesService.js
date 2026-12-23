const BASE = 'https://places.googleapis.com/v1';
const KEY = import.meta.env.VITE_GOOGLE_ROUTES_KEY;
const CLONMEL = { latitude: 52.355, longitude: -7.704 };

const suggestionCache = new Map(); // the same text isn't searched twice

export async function fetchSuggestions(input, sessionToken, { signal } = {}) {
  const query = input.trim().replace(/\s+/g, ' ');
  const cacheKey = query.toLowerCase();
  if (suggestionCache.has(cacheKey)) return suggestionCache.get(cacheKey);

  const response = await fetch(`${BASE}/places:autocomplete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': KEY,
      'X-Goog-FieldMask': 'suggestions.placePrediction.placeId,suggestions.placePrediction.text.text',
    },
    body: JSON.stringify({
      input: query,
      sessionToken,
      includedRegionCodes: ['ie'], // Irish addresses only
      locationBias: { circle: { center: CLONMEL, radius: 30000 } }, // nearby ones first
    }),
    signal,
  });

    if (!response.ok) {
    const details = await response.json().catch(() => null);
    throw new Error(`Suggestions failed (${response.status}): ${details?.error?.message}`);
  }
  const data = await response.json();

  const suggestions = (data.suggestions ?? [])
    .filter((item) => item.placePrediction)
    .map(({ placePrediction }) => ({ id: placePrediction.placeId, text: placePrediction.text.text }));

  suggestionCache.set(cacheKey, suggestions);
  return suggestions;
}

// Coordinates of the selected suggestion
export async function fetchPlaceLocation(placeId, sessionToken, { signal } = {}) {
  const response = await fetch(`${BASE}/places/${placeId}?sessionToken=${sessionToken}`, {
    headers: { 'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': 'location' },
    signal,
  });

  if (!response.ok) throw new Error(`Place lookup failed (${response.status})`);
  const data = await response.json();
  if (!data.location) throw new Error('No location for this place');
  return data.location; // { latitude, longitude }
}
// Lookups go through our own server functions, so the Google key stays on the server
const suggestionCache = new Map(); // the same text isn't searched twice

export async function fetchSuggestions(input, sessionToken, { signal } = {}) {
  const query = input.trim().replace(/\s+/g, ' ');
  const cacheKey = query.toLowerCase();
  if (suggestionCache.has(cacheKey)) return suggestionCache.get(cacheKey);

  const response = await fetch('/api/places/suggest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input: query, sessionToken }),
    signal,
  });

  if (!response.ok) throw new Error(`Suggestions failed (${response.status})`);
  const data = await response.json();

  const suggestions = (data.suggestions ?? [])
    .filter((item) => item.placePrediction)
    .map(({ placePrediction }) => ({ id: placePrediction.placeId, text: placePrediction.text.text }));

  suggestionCache.set(cacheKey, suggestions);
  return suggestions;
}

// Coordinates of the selected suggestion
export async function fetchPlaceLocation(placeId, sessionToken, { signal } = {}) {
  const response = await fetch(
    `/api/places/location?${new URLSearchParams({ placeId, sessionToken: sessionToken ?? '' })}`,
    { signal },
  );

  if (!response.ok) throw new Error(`Place lookup failed (${response.status})`);
  const data = await response.json();
  if (!data.location) throw new Error('No location for this place');
  return data.location; // { latitude, longitude }
}
// The lookup goes through our own server function, so the Data8 key stays on the server
const cache = new Map(); // the same Eircode is never looked up twice in one visit
const locations = new Map();

export const getEircodeLocation = (eircode) => locations.get(eircode);

export async function lookupEircode(eircode, { signal } = {}) {
  if (cache.has(eircode)) return cache.get(eircode);

  const response = await fetch("/api/eircode", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eircode }),
    signal,
  });

  if (!response.ok) throw new Error(`Lookup failed (${response.status})`);
  const data = await response.json();
  if (!data.Status?.Success)
    throw new Error(data.Status?.ErrorMessage ?? "Lookup failed");

  // One line of text per address, without the empty parts
  const addresses = (data.Results ?? []).map((result) =>
    result.Address.Lines.filter(Boolean).join(", "),
  );

  const location = data.Results?.[0]?.RawAddress?.Location;
  if (location?.Latitude && location?.Longitude) {
    locations.set(eircode, {
      latitude: location.Latitude,
      longitude: location.Longitude,
    });
  }

  cache.set(eircode, addresses);
  return addresses;
}
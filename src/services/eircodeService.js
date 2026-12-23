// Local development goes through the Vite proxy; the live site calls Data8 directly
const URL = import.meta.env.DEV
  ? '/data8/Eircode/GetFullAddress.json'
  : 'https://webservices.data-8.co.uk/Eircode/GetFullAddress.json';
const cache = new Map(); // the same Eircode is never looked up twice in one visit
const locations = new Map();

export const getEircodeLocation = (eircode) => locations.get(eircode);

export async function lookupEircode(eircode, { signal } = {}) {
  if (cache.has(eircode)) return cache.get(eircode);

  const response = await fetch(
    `${URL}?key=${encodeURIComponent(import.meta.env.VITE_DATA8_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        licence: "WebClick",
        eircode,
        options: { ReturnResultCount: true, PreferredLanguage: "en" },
      }),
      signal,
    },
  );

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

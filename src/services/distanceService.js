import { visitContent } from "../data/content";

const URL = "https://routes.googleapis.com/directions/v2:computeRoutes";
const cache = new Map(); // one Google call per destination

export async function getDrivingDistance(destination, { signal } = {}) {
  const key = `${destination.latitude},${destination.longitude}`;
  if (cache.has(key)) return cache.get(key);

  const response = await fetch(URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": import.meta.env.VITE_GOOGLE_ROUTES_KEY,
      "X-Goog-FieldMask": "routes.distanceMeters",
    },
    body: JSON.stringify({
      origin: { address: visitContent.address },
      destination: { location: { latLng: destination } },
      travelMode: "DRIVE",
    }),
    signal,
  });

  if (!response.ok)
    throw new Error(`Distance lookup failed (${response.status})`);
  const data = await response.json();
  const meters = data.routes?.[0]?.distanceMeters;
  if (meters === undefined) throw new Error("No route found");

  cache.set(key, meters);
  return meters;
}
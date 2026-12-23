import { useEffect, useState } from 'react';
import { getDrivingDistance } from '../services/distanceService';

// `location` is { latitude, longitude }, or null until an address is known
export function useDeliveryDistance(location) {
  const latitude = location?.latitude;
  const longitude = location?.longitude;
  const key = location ? `${latitude},${longitude}` : '';
  const [result, setResult] = useState({ key: '', status: 'idle', km: null });

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();

    getDrivingDistance({ latitude, longitude }, { signal: controller.signal })
      .then((meters) => {
        if (controller.signal.aborted) return;
        // Every started kilometre counts: 4.01 km is charged as 5 km
        setResult({ key, status: 'done', km: Math.max(1, Math.ceil(meters / 1000)) });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setResult({ key, status: 'error', km: null });
      });

    return () => controller.abort();
  }, [key, latitude, longitude]);

  if (!key) return { status: 'idle', km: null };
  // Never use the distance of a different place
  return result.key === key ? result : { status: 'loading', km: null };
}
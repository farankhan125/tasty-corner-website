import { getEircodeLocation } from '../services/eircodeService';
import { maxKm } from '../utils/pricing';
import { useDeliveryDistance } from './useDeliveryDistance';
import { useEircodeLookup } from './useEircodeLookup';
import { useOrder } from './useOrder';

// The shared order choice, plus a distance check of the confirmed address (needed for the delivery fee).
export function useCheckoutOrder() {
  const order = useOrder();
  const { type, confirmed } = order;
  const isDelivery = type === 'delivery';
  const details = confirmed?.details ?? {};
  const usingEircode = details.mode === 'eircode';
  const eircode = details.eircode ?? '';

  const lookup = useEircodeLookup(eircode, isDelivery && usingEircode);
  const location = !isDelivery
    ? null
    : usingEircode
      ? lookup.status === 'done' ? getEircodeLocation(eircode.trim()) : null
      : details.pick?.location ?? null;
  const distance = useDeliveryDistance(location);

  let status = 'idle'; // collection, or nothing chosen
  // A saved address already has its distance, so nothing is looked up.
  if (isDelivery && confirmed?.savedId) {
    const km = confirmed.distanceKm;
    return { ...order, status: km > maxKm ? 'outOfRange' : 'ok', km: km > maxKm ? '' : km };
  }
  if (isDelivery) {
    const waiting = usingEircode && (lookup.status === 'loading' || (lookup.status === 'idle' && eircode));
    if (waiting || distance.status === 'loading') status = 'checking';
    else if (distance.status !== 'done') status = 'failed';
    else status = distance.km > maxKm ? 'outOfRange' : 'ok';
  }

  return { ...order, status, km: status === 'ok' ? distance.km : '' };
}
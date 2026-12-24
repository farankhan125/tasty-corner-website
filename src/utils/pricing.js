import { visitContent } from '../data/content';
import { formatPrice } from './formatPrice';
import { SERVICE_CHARGE } from '../data/prices';

// All amounts are in cents.
export const { minOrder, baseFee, baseKm, extraPerKm, maxKm } = visitContent.delivery;

// €3.00 up to 3 km, then €1.00 for each extra started km.
export const deliveryFeeForKm = (km) => baseFee + Math.max(0, km - baseKm) * extraPerKm;

// What the customer picks at checkout: "Up to 3 km", "3 to 4 km", ... "9 to 10 km".
export const distanceOptions = Array.from({ length: maxKm - baseKm + 1 }, (_, index) => {
  const km = baseKm + index;
  const range = km === baseKm ? `Up to ${baseKm} km` : `${km - 1} to ${km} km`;
  return { value: String(km), label: `${range} (${formatPrice(deliveryFeeForKm(km))})` };
});

// `distance` is the chosen option's value (the upper km of the band) or '' if nothing is chosen yet.
export function getTotals(orderType, subtotal, distance) {
  const km = Number(distance) || null;
  const isDelivery = orderType === 'delivery';
  const deliveryFee = isDelivery ? deliveryFeeForKm(km ?? baseKm) : 0;
  const serviceCharge = SERVICE_CHARGE;
  return { subtotal, serviceCharge, deliveryFee, total: subtotal + serviceCharge + deliveryFee, feeIsEstimate: isDelivery && !km };
}

// Collection has no minimum; delivery orders must reach the minimum order amount.
export const meetsMinimum = (orderType, subtotal) => orderType !== 'delivery' || subtotal >= minOrder;
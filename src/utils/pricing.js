import { visitContent } from '../data/content';
import { SERVICE_CHARGE, deliveryFeeForKm } from '../data/prices';

// All amounts are in cents.
export const { minOrder, baseKm, maxKm } = visitContent.delivery;

// `distance` is the driving distance in km, or '' if it isn't known yet.
export function getTotals(orderType, subtotal, distance) {
  const km = Number(distance) || null;
  const isDelivery = orderType === 'delivery';
  const deliveryFee = isDelivery ? deliveryFeeForKm(km ?? baseKm) : 0;
  const serviceCharge = SERVICE_CHARGE;
  return { subtotal, serviceCharge, deliveryFee, total: subtotal + serviceCharge + deliveryFee, feeIsEstimate: isDelivery && !km };
}

// Collection has no minimum; delivery orders must reach the minimum order amount.
export const meetsMinimum = (orderType, subtotal) => orderType !== 'delivery' || subtotal >= minOrder;
export const EXTRA_TOPPING_PRICE = 150;
export const CHEESE_PRICE = 150;
export const SERVICE_CHARGE = 79;

export const DELIVERY = { minOrder: 1000, baseFee: 300, baseKm: 3.5, extraPerKm: 100, maxKm: 10 };

// Base fee up to baseKm, then extraPerKm for each started km beyond it. `km` is the unrounded distance.
export const deliveryFeeForKm = (km) =>
  DELIVERY.baseFee + Math.ceil(Math.max(0, km - DELIVERY.baseKm)) * DELIVERY.extraPerKm;

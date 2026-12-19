// When the current "fly to cart" animation lands (performance.now() timestamp).
// The cart badge and basket bar wait for it, so the number changes as the item arrives.
export const flightState = { until: 0 };
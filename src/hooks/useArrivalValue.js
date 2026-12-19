import { useEffect, useState } from 'react';
import { flightState } from '../motion/flightState';

// Returns `value`, but holds back increases until an item that is flying to the cart has landed.
// Decreases and the very first item (0 -> 1) apply immediately.
export function useArrivalValue(value) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (value === shown) return undefined;
    const isIncrease = value > shown && shown !== 0;
    const wait = isIncrease ? Math.max(0, flightState.until - performance.now()) : 0;
    const id = setTimeout(() => setShown(value), wait);
    return () => clearTimeout(id);
  }, [value, shown]);

  return shown;
}
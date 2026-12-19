import { useContext } from 'react';
import { FlyContext } from '../motion/flyContext';

// fly(element, item): a small copy of the item flies from `element` to the cart.
export function useFlyToCart() {
  return useContext(FlyContext);
}
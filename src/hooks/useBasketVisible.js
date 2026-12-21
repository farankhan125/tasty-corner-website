import { useLocation } from 'react-router-dom';
import { useCart } from './useCart';

// The floating basket bar shows whenever the cart has items, except on the checkout page itself.
export function useBasketVisible() {
  const { itemCount } = useCart();
  const { pathname } = useLocation();
  return itemCount > 0 && pathname !== '/checkout';
}
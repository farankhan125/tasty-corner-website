import { useCallback, useEffect, useRef, useState } from 'react';
import { hasModifiers } from '../utils/modifiers';
import { useCart } from './useCart';
import { useFlyToCart } from './useFlyToCart';
import { useModifierModal } from './useModifierModal';

// Handles a "+" button: items with choices open the modal, simple items go straight to the cart
// (with a small copy of the item flying to the cart). `justAdded` is true for a moment after adding.
export function useAddToCart(item) {
  const { addItem } = useCart();
  const { open } = useModifierModal();
  const fly = useFlyToCart();
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const flash = useCallback(() => {
    setJustAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setJustAdded(false), 1200);
  }, []);

  const add = (event) => {
    if (hasModifiers(item)) {
      open(item, flash);
      return;
    }
    addItem(item);
    flash();
    fly(event?.currentTarget, item);
  };

  return { add, justAdded };
}
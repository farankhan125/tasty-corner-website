import { useCallback, useEffect, useRef, useState } from 'react';
import { hasModifiers } from '../utils/modifiers';
import { useCart } from './useCart';
import { useFlyToCart } from './useFlyToCart';
import { useModifierModal } from './useModifierModal';
import { useOrder } from './useOrder';
import { getShopStatus } from './useShopStatus';

// Handles a "+" button. An order type is needed first. Then items with choices open the modal and
// simple items go straight to the cart. `justAdded` is true for a moment after adding.
export function useAddToCart(item) {
  const { addItem } = useCart();
  const { open } = useModifierModal();
  const { requireOrderType } = useOrder();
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
    const button = event?.currentTarget; // read now: the add may happen after the pop-up
    // Closed: every item opens its pop-up, where the button says we're closed.
    if (!getShopStatus().isOpen) {
      open(item);
      return;
    }
    requireOrderType(() => {
      if (hasModifiers(item)) {
        open(item, flash);
        return;
      }
      addItem(item);
      flash();
      fly(button, item);
    });
  };

  return { add, justAdded };
}
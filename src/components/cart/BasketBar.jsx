import { AnimatePresence, m } from 'motion/react';
import { useArrivalValue } from '../../hooks/useArrivalValue';
import { useBasketVisible } from '../../hooks/useBasketVisible';
import { useCart } from '../../hooks/useCart';
import { useCartDrawer } from '../../hooks/useCartDrawer';
import AnimatedNumber from '../../motion/AnimatedNumber';
import { SPRING_POP, SPRING_SOFT } from '../../motion/tokens';
import { formatPrice } from '../../utils/formatPrice';

// Floating "View basket" bar at the bottom of the screen. Opens the cart drawer.
// It slides up when the first item is added and back down when the cart empties.
export default function BasketBar() {
  const visible = useBasketVisible();
  const { itemCount, subtotal } = useCart();
  const { open } = useCartDrawer();
  // Numbers update when a flying item lands in the bar.
  const shownCount = useArrivalValue(itemCount);
  const shownSubtotal = useArrivalValue(subtotal);

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          key="basket-bar"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          initial={{ y: '140%' }}
          animate={{ y: 0 }}
          exit={{ y: '140%', transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } }}
          transition={SPRING_SOFT}
        >
          <button
            type="button"
            onClick={open}
            aria-haspopup="dialog"
            aria-label={`View basket, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}, ${formatPrice(subtotal)}`}
            className="pointer-events-auto flex w-full max-w-md items-center gap-4 rounded-full bg-cocoa py-2.5 pl-2.5 pr-6 text-cream shadow-2xl shadow-black/40 ring-1 ring-cream/15 transition-[background-color,transform,scale] duration-200 hover:bg-[#3b2b28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-yellow active:scale-[0.98]"
          >
            {/* key restarts the pop each time the count changes */}
            <m.span
              key={shownCount}
              data-cart-target="basket"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-yellow font-bold text-cocoa"
              initial={{ scale: 1.4 }}
              animate={{ scale: 1 }}
              transition={SPRING_POP}
              aria-hidden="true"
            >
              {shownCount}
            </m.span>
            <span className="flex-1 text-left text-lg font-bold" aria-hidden="true">
              View basket
            </span>
            <span className="font-display text-2xl leading-none" aria-hidden="true">
              <AnimatedNumber value={shownSubtotal} format={formatPrice} />
            </span>
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
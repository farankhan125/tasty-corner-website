import { cartLimitError } from '../../data/limits';
import { AnimatePresence, m } from 'motion/react';
import { visitContent } from '../../data/content';
import { useCart } from '../../hooks/useCart';
import { useModalDialog } from '../../hooks/useModalDialog';
import { useShopStatus } from '../../hooks/useShopStatus';
import AnimatedNumber from '../../motion/AnimatedNumber';
import TextSwap from '../../motion/TextSwap';
import { EASE_OUT, SPRING_SOFT, fadeUp, stagger } from '../../motion/tokens';
import { formatPrice } from '../../utils/formatPrice';
import { closedMessage } from '../../utils/openingHours';
import Button from '../ui/Button';
import { CartIcon, CloseIcon } from '../ui/icons';
import CartLine from './CartLine';

const { minOrder } = visitContent.delivery;

export default function CartDrawer({ onClose }) {
  const { items, itemCount, subtotal, increaseItem, decreaseItem, removeItem } = useCart();
  const { closing, requestClose, dialogProps, handleAnimationComplete } = useModalDialog(onClose);

  const shop = useShopStatus();
  const isEmpty = items.length === 0;
  const tooBig = cartLimitError(items);

  return (
    <m.dialog
      {...dialogProps}
      aria-labelledby="cart-title"
      initial={{ x: '100%' }}
      animate={{ x: closing ? '100%' : 0 }}
      transition={closing ? { duration: 0.26, ease: [0.4, 0, 1, 1] } : SPRING_SOFT}
      onAnimationComplete={handleAnimationComplete}
      className="cart-drawer fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-none overflow-clip bg-cream p-0 text-cocoa shadow-2xl backdrop:bg-cocoa/60 backdrop:backdrop-blur-[2px] sm:max-w-md"
    >
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-start justify-between gap-4 px-5 pb-4 pt-5">
          <div>
            <h2 id="cart-title" className="font-display text-4xl uppercase leading-none text-brand-red">
              Your order
            </h2>
            <p className="mt-1.5 text-sm text-cocoa/70">
              <TextSwap id={isEmpty ? 'empty' : itemCount}>
                {isEmpty ? 'Nothing here yet' : `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
              </TextSwap>
            </p>
          </div>
          <m.button
            type="button"
            onClick={requestClose}
            aria-label="Close cart"
            whileTap={{ scale: 0.88 }}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-cocoa shadow-sm transition-colors hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            <CloseIcon className="size-5" />
          </m.button>
        </header>

        <AnimatePresence mode="wait" initial={false}>
          {isEmpty ? (
            <m.div
              key="empty"
              className="flex flex-1 flex-col items-center justify-center px-8 pb-16 text-center"
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              variants={stagger(0.09)}
            >
              <m.span
                variants={{ hidden: { scale: 0.6, opacity: 0 }, show: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 18 } } }}
                className="grid size-20 place-items-center rounded-full bg-white text-brand-red shadow-sm"
              >
                <CartIcon className="size-9" />
              </m.span>
              <m.p variants={fadeUp(14, 0.5)} className="mt-5 font-display text-2xl uppercase text-brand-red">
                Your cart is empty
              </m.p>
              <m.p variants={fadeUp(14, 0.5)} className="mt-2 max-w-xs text-sm text-cocoa/70">
                Add a few favourites from the menu and they will show up here.
              </m.p>
              <m.div variants={fadeUp(14, 0.5)} className="mt-6">
                <Button href="/menu" onClick={requestClose} size="lg">
                  Browse the menu
                </Button>
              </m.div>
            </m.div>
          ) : (
            <m.div
              key="list"
              className="flex min-h-0 flex-1 flex-col"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.25, ease: EASE_OUT } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <ul className="flex-1 divide-y divide-cocoa/10 overflow-y-auto overscroll-contain px-5">
                <AnimatePresence initial={false}>
                  {tooBig && (
                    <li role="alert" className="rounded-xl bg-white p-3 text-sm font-semibold text-brand-red">{tooBig}</li>
                  )}
                  {items.map((line) => (
                    <CartLine
                      key={line.lineId}
                      line={line}
                      closed={!shop.isOpen}
                      onIncrease={increaseItem}
                      onDecrease={decreaseItem}
                      onRemove={removeItem}
                    />
                  ))}
                </AnimatePresence>
              </ul>

              <footer className="shrink-0 border-t border-cocoa/10 bg-cream px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
                <div className="flex items-baseline justify-between items-center">
                  <span className="font-bold">Subtotal</span>
                  <span className="font-display text-3xl leading-none">
                    <AnimatedNumber value={subtotal} format={formatPrice} />
                  </span>
                </div>
                {!shop.isOpen && (
                  <p role="status" className="mt-2 rounded-xl bg-brand-red/10 px-3 py-2 text-sm font-bold text-brand-red">
                    {closedMessage(shop)}
                  </p>
                )}
                <p className="mt-1.5 text-xs text-cocoa/60">
                  Delivery fee is added at checkout.
                  {subtotal < minOrder && ` Delivery orders start at ${formatPrice(minOrder)}.`}
                </p>
                {tooBig ? (
                  <Button as="button" type="button" disabled size="lg" className="mt-4 w-full cursor-not-allowed opacity-50">
                    Checkout
                  </Button>
                ) : (
                  <Button href="/checkout" onClick={requestClose} size="lg" className="mt-4 w-full">
                    Checkout
                  </Button>
                )}
              </footer>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.dialog>
  );
}
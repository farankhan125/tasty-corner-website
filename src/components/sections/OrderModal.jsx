import { m } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { EASE_OUT, SPRING_SOFT } from '../../motion/tokens';
import { CloseIcon } from '../ui/icons';
import DeliveryDetails from './DeliveryDetails';
import SavedAddresses from '../checkout/SavedAddresses';
import { useAccount } from '../../hooks/useAccount';
import { useOrder } from '../../hooks/useOrder';

const choices = [
  { value: 'delivery', icon: '🛵', title: 'Delivery', text: 'We bring it to your door' },
  { value: 'collection', icon: '🛍️', title: 'Collection', text: 'Pick it up from our counter' },
];

const titles = {
  choose: 'How would you like your order?',
  delivery: 'Where should we deliver?',
};

// Each step slides in when it becomes the active one.
const stepMotion = (active, from) => ({
  initial: false,
  animate: active ? { opacity: 1, x: 0 } : { opacity: 0, x: from },
  transition: { duration: 0.35, ease: EASE_OUT },
});

// Mounted only while open. A native <dialog> gives focus trapping, Escape to close
// and returns focus to the button that opened it.
export default function OrderModal({ initialStep = 'choose', onChooseCollection, onConfirmDelivery, onClose }) {
  const ref = useRef(null);
  const [closing, setClosing] = useState(false);
  const close = () => setClosing(true);
  // Step 1 is choosing the order type. Step 2 is the delivery address.
  const [step, setStep] = useState(initialStep);
  const titleRef = useRef(null);
  const view = step === 'choose' ? 'choose' : 'delivery';
  const saved = useAccount()?.addresses ?? [];
  const { confirmed } = useOrder();
  // A typed address opens filled in; a saved one opens on the saved list.
  const [newAddress, setNewAddress] = useState(() => Boolean(confirmed && !confirmed.savedId));
  const showSaved = saved.length > 0 && !newAddress;
  const confirm = (confirmed) => {
    onConfirmDelivery(confirmed);
    close();
  };

  const chooseCollection = () => {
    if (closing) return;
    onChooseCollection();
    close();
  };
  const choose = (value) => (value === 'collection' ? chooseCollection() : setStep('details'));

  // Moves keyboard and screen reader users to the new step's heading.
  useEffect(() => {
    titleRef.current.focus();
  }, [step]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      // .modifier-dialog (index.css) fades the backdrop in and out.
      className="modifier-dialog mx-auto mb-0 mt-auto w-full max-w-md overflow-visible lg:max-w-2xl bg-transparent p-0 text-cocoa backdrop:bg-black/60 sm:my-auto"
      aria-labelledby="order-modal-title"
      data-closing={closing || undefined}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={onClose}
      onKeyDown={(event) => {
        // Escape closes an open suggestion list first, not the whole pop-up.
        if (event.key === 'Escape' && event.target.getAttribute('aria-expanded') === 'true') event.preventDefault();
      }}
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <m.div
        className="max-h-[90dvh] overflow-y-auto rounded-t-3xl bg-cream p-6 shadow-2xl sm:rounded-3xl lg:p-10"
        initial={{ opacity: 0, y: 80 }}
        animate={closing ? { opacity: 0, y: 80 } : { opacity: 1, y: 0 }}
        transition={closing ? { duration: 0.2, ease: EASE_OUT } : SPRING_SOFT}
        onAnimationComplete={() => closing && ref.current.close()}
      >
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep('choose')}
            aria-label="Back"
            className={`shrink-0 rounded-full bg-cocoa/10 p-2 transition-colors hover:bg-cocoa/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${step === 'choose' ? 'invisible' : ''}`}
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </button>
          <button type="button" onClick={close} aria-label="Close" className="shrink-0 rounded-full bg-cocoa/10 p-2 transition-colors hover:bg-cocoa/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red">
            <CloseIcon />
          </button>
        </div>

        <h2
          id="order-modal-title"
          ref={titleRef}
          tabIndex={-1}
          className="font-display text-3xl uppercase leading-none focus:outline-none lg:text-4xl"
        >
          {titles[view]}
        </h2>

        <m.div className={`mt-6 grid gap-3 sm:grid-cols-2 ${view === 'choose' ? '' : 'hidden'}`} {...stepMotion(view === 'choose', -24)}>
          {choices.map(({ value, icon, title, text }) => (
            <button
              key={value}
              type="button"
              onClick={() => choose(value)}
              className="flex flex-col items-center gap-1 rounded-2xl border-2 border-transparent bg-cocoa/10 px-4 py-6 text-center lg:py-10 transition hover:-translate-y-0.5 hover:bg-brand-yellow hover:shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
            >
              <span className="text-4xl" aria-hidden="true">
                {icon}
              </span>
              <span className="font-display text-2xl uppercase">{title}</span>
              <span className="text-sm text-cocoa/70">{text}</span>
            </button>
          ))}
        </m.div>

        {/* Both stay in the page, so a typed address is kept if the customer goes back. */}
        <div className={view === 'choose' ? 'hidden' : 'mt-4'}>
          <m.div className={view === 'delivery' ? '' : 'hidden'} {...stepMotion(view === 'delivery', 24)}>
            {showSaved ? (
              <SavedAddresses addresses={saved} selectedId={confirmed?.savedId} onConfirm={confirm}
                onDifferent={() => setNewAddress(true)} />
            ) : (
              <>
                {saved.length > 0 && (
                  <button type="button" onClick={() => setNewAddress(false)}
                    className="mb-3 text-sm font-bold text-brand-red underline underline-offset-4">
                    Choose a saved address
                  </button>
                )}
                <DeliveryDetails onSwitchToCollection={chooseCollection} onConfirm={confirm} />
              </>
            )}
          </m.div>
        </div>
      </m.div>
    </dialog>
  );
}
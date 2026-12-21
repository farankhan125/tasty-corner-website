import { m } from 'motion/react';
import { visitContent } from '../../data/content';
import { allergenLabels } from '../../data/menu';
import { useModalDialog } from '../../hooks/useModalDialog';
import { EASE_OUT } from '../../motion/tokens';
import { CloseIcon } from '../ui/icons';

// A small pop-up listing the allergens in one item.
export default function AllergenDialog({ item, onClose }) {
  const { closing, requestClose, dialogProps, handleAnimationComplete } = useModalDialog(onClose);
  const labels = allergenLabels(item.allergens);

  return (
    <m.dialog
      {...dialogProps}
      aria-labelledby="allergen-title"
      initial={{ opacity: 0, scale: 0.96, y: 16 }}
      animate={closing ? { opacity: 0, scale: 0.97, y: 10 } : { opacity: 1, scale: 1, y: 0 }}
      transition={closing ? { duration: 0.2, ease: [0.4, 0, 1, 1] } : { duration: 0.35, ease: EASE_OUT }}
      onAnimationComplete={handleAnimationComplete}
      className="modifier-dialog fixed inset-0 m-auto h-fit max-h-[85svh] w-[calc(100%-2rem)] max-w-sm overflow-clip rounded-3xl bg-cream p-0 text-cocoa shadow-2xl backdrop:bg-cocoa/60 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-cocoa/60">Allergens</p>
            <h2 id="allergen-title" className="mt-1 font-display text-3xl uppercase leading-none text-brand-red">
              {item.name}
            </h2>
          </div>
          <m.button
            type="button"
            onClick={requestClose}
            aria-label="Close"
            whileTap={{ scale: 0.88 }}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-cocoa shadow-sm transition-colors hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            <CloseIcon className="size-4" />
          </m.button>
        </div>

        <p className="mt-5 text-sm font-semibold">Contains:</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {labels.map((label) => (
            <li key={label} className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold shadow-sm">
              {label}
            </li>
          ))}
        </ul>

        <p className="mt-5 text-xs leading-relaxed text-cocoa/70">
          Toppings, sides and extras you choose may add other allergens. If you have an allergy, tell us in the order
          notes at checkout or call us on {visitContent.phone.display}.
        </p>
      </div>
    </m.dialog>
  );
}
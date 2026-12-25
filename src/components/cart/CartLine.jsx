import { m } from 'motion/react';
import { EASE_OUT, SPRING_POP } from '../../motion/tokens';
import { formatPrice } from '../../utils/formatPrice';
import { formatModifiers } from '../../utils/modifiers';
import { MinusIcon, PlusIcon, TrashIcon } from '../ui/icons';

const stepperButton =
  'grid size-8 place-items-center rounded-full border-2 border-cocoa/20 bg-white text-cocoa transition-colors hover:border-brand-red hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red';

// Lines slide open when added and collapse when removed, so the lines below glide up to fill the gap.
export default function CartLine({ line, closed, onIncrease, onDecrease, onRemove }) {
  const choices = formatModifiers(line.modifiers);

  return (
    <m.li
      className="overflow-hidden"
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
    >
      <div className="py-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl uppercase leading-tight text-brand-red">{line.name}</h3>
          <span className="shrink-0 font-display text-lg leading-tight">{formatPrice(line.price * line.quantity)}</span>
        </div>

        {choices.length > 0 && (
          <dl className="mt-1.5 space-y-0.5 text-sm leading-snug text-cocoa/75">
            {choices.map((choice) => (
              <div key={choice.id}>
                <dt className="inline font-semibold text-cocoa">{choice.title}: </dt>
                <dd className="inline">{choice.text}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <m.button
              type="button"
              onClick={() => onDecrease(line.lineId)}
              aria-label={line.quantity === 1 ? `Remove ${line.name}` : `Decrease quantity of ${line.name}`}
              whileTap={{ scale: 0.85 }}
              className={stepperButton}
            >
              <MinusIcon className="size-4" />
            </m.button>
            <m.span
              key={line.quantity}
              className="inline-block w-6 text-center font-bold"
              initial={{ scale: 1.35 }}
              animate={{ scale: 1 }}
              transition={SPRING_POP}
              aria-label={`Quantity ${line.quantity}`}
            >
              {line.quantity}
            </m.span>
            <m.button
              type="button"
              onClick={() => onIncrease(line.lineId)}
              disabled={closed}
              aria-label={`Increase quantity of ${line.name}`}
              whileTap={{ scale: 0.85 }}
              className="grid size-8 place-items-center rounded-full bg-brand-yellow text-cocoa shadow-[0_2px_0_rgba(0,0,0,0.2)] transition-colors hover:bg-[#ffd83d] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
            >
              <PlusIcon className="size-4" />
            </m.button>
            {line.quantity > 1 && <span className="text-xs text-cocoa/60">{formatPrice(line.price)} each</span>}
          </div>

          <m.button
            type="button"
            onClick={() => onRemove(line.lineId)}
            aria-label={`Remove ${line.name} from cart`}
            whileTap={{ scale: 0.85 }}
            className="grid size-8 place-items-center rounded-full text-cocoa/60 transition-colors hover:bg-brand-red/10 hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            <TrashIcon className="size-[18px]" />
          </m.button>
        </div>
      </div>
    </m.li>
  );
}
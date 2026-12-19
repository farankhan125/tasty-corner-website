import { useAddToCart } from '../../hooks/useAddToCart';
import { m } from 'motion/react';
import { RevealItem } from '../../motion/Reveal';
import { formatItemPrice } from '../../utils/formatPrice';
import AddIcon from './AddIcon';

export default function MenuItem({ item }) {
  const { add, justAdded } = useAddToCart(item);

  return (
    <RevealItem as="li" y={18} className="border-b border-brand-red/70 pb-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-xl uppercase leading-tight text-brand-red sm:text-2xl">{item.name}</h3>
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-md bg-brand-red px-2.5 py-1 font-display text-base text-cream">
            {formatItemPrice(item)}
          </span>
          <m.button
            type="button"
            onClick={add}
            aria-label={`Add ${item.name} to cart`}
            whileTap={{ scale: 0.85 }}
            className={`grid size-8 place-items-center rounded-full text-cream transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${
              justAdded ? 'bg-brand-green' : 'bg-maroon hover:bg-brand-red'
            }`}
          >
            <AddIcon added={justAdded} className="size-4" />
          </m.button>
        </div>
      </div>
      {item.description && <p className="mt-2 max-w-sm text-sm leading-snug text-cocoa/80">{item.description}</p>}
      <span className="sr-only" aria-live="polite">
        {justAdded ? `${item.name} added to cart` : ''}
      </span>
    </RevealItem>
  );
}
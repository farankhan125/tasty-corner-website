import { m } from 'motion/react';
import { useState } from 'react';
import { useAddToCart } from '../../hooks/useAddToCart';
import { formatPrice } from '../../utils/formatPrice';
import AddIcon from '../ui/AddIcon';
import ItemPhoto from '../ui/ItemPhoto';
import { InfoIcon } from '../ui/icons';
import AllergenDialog from './AllergenDialog';

export default function MenuCard({ item, category }) {
  const { add, justAdded } = useAddToCart(item);
  const [showAllergens, setShowAllergens] = useState(false);

  return (
    <article className="group/card flex h-full flex-col rounded-2xl border border-cocoa/10 bg-white p-3 shadow-sm transition-[transform,translate,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:shadow-cocoa/10 sm:p-4">
      <ItemPhoto item={item} category={category} className="aspect-4/3 rounded-xl" />

      <h3 className="mt-3 font-display text-lg uppercase leading-tight text-brand-red sm:text-xl">{item.name}</h3>
      {item.description && (
        <p className="mt-1 line-clamp-3 text-sm leading-snug text-cocoa/70">{item.description}</p>
      )}

      {item.allergens.length > 0 && (
        <button
          type="button"
          onClick={() => setShowAllergens(true)}
          className="mt-2 inline-flex items-center gap-1 self-start rounded text-xs font-semibold text-cocoa/65 underline-offset-2 transition-colors hover:text-brand-red hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
        >
          <InfoIcon className="size-3.5" />
          Allergens
        </button>
      )}

      <div className="mt-auto flex items-center justify-between pt-4">
        <span className="font-display text-xl text-cocoa sm:text-2xl">
          {item.fromPrice && <span className="mr-1 font-sans text-xs font-semibold text-cocoa/60">From</span>}
          {formatPrice(item.price)}
        </span>
        <m.button
          type="button"
          onClick={add}
          aria-label={`Add ${item.name} to cart`}
          whileTap={{ scale: 0.86 }}
          className={`grid size-10 place-items-center rounded-full shadow-[0_2px_0_rgba(0,0,0,0.2)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${
            justAdded ? 'bg-brand-green text-white' : 'bg-brand-yellow text-cocoa hover:bg-[#ffd83d]'
          }`}
        >
          <AddIcon added={justAdded} />
        </m.button>
      </div>
      <span className="sr-only" aria-live="polite">
        {justAdded ? `${item.name} added to cart` : ''}
      </span>

      {showAllergens && <AllergenDialog item={item} onClose={() => setShowAllergens(false)} />}
    </article>
  );
}
import { useState } from 'react';
import FadeImage from './FadeImage';

// Category photo with a tinted emoji tile as the fallback if the image can't load.
export default function ItemPhoto({ item, category, className = '' }) {
  const [failed, setFailed] = useState(false);
  const image = item.image ?? category.image;

  return (
    <div className={`overflow-hidden ${category.tint} ${className}`}>
      {image && !failed ? (
        <FadeImage src={image} alt="" loading="lazy" onError={() => setFailed(true)} className="size-full object-cover group-hover/card:scale-105" />
      ) : (
        <span className="grid size-full place-items-center text-6xl transition-transform duration-500 ease-out group-hover/card:scale-110" aria-hidden="true">
          {category.emoji}
        </span>
      )}
    </div>
  );
}
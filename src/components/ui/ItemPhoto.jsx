import { useEffect, useState } from 'react';
import FadeImage from './FadeImage';

export default function ItemPhoto({ item, category, className = '' }) {
  const images = [
    ...new Set([item.image, category.image, category.fallbackImage].filter(Boolean)),
  ];
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    setImageIndex(0);
  }, [item.image, category.image, category.fallbackImage]);

  const image = images[imageIndex];

  return (
    <div className={`overflow-hidden ${category.tint} ${className}`}>
      {image ? (
        <FadeImage
          src={image}
          alt=""
          loading="lazy"
          onError={() => setImageIndex((index) => Math.min(index + 1, images.length))}
          className="size-full object-cover group-hover/card:scale-105"
        />
      ) : (
        <span
          className="grid size-full place-items-center text-6xl transition-transform duration-500 ease-out group-hover/card:scale-110"
          aria-hidden="true"
        >
          {category.emoji}
        </span>
      )}
    </div>
  );
}
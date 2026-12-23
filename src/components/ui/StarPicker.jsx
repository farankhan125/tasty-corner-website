import { useState } from 'react';
import { StarIcon } from './icons';

export default function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;

  return (
    <fieldset>
      <legend className="text-sm font-bold">Your rating</legend>
      <div className="mt-2 flex" onMouseLeave={() => setHovered(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <label key={star} className="cursor-pointer p-1" onMouseEnter={() => setHovered(star)}>
            <input
              type="radio"
              name="rating"
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              className="peer sr-only"
              aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
            />
            <StarIcon
              className={`size-8 rounded peer-focus-visible:outline-2 peer-focus-visible:outline-brand-red ${
                star <= shown ? 'text-brand-red' : 'text-brand-red/25'
              }`}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
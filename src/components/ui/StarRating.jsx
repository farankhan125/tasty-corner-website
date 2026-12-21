import { StarIcon } from './icons';

export default function StarRating({ rating = 5, max = 5 }) {
  return (
    <div className="flex gap-1" role="img" aria-label={`${rating} out of ${max} stars`}>
      {Array.from({ length: max }, (_, i) => (
        <StarIcon key={i} className={`size-4 ${i < rating ? 'text-brand-red' : 'text-brand-red/25'}`} />
      ))}
    </div>
  );
}
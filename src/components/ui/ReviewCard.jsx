import StarRating from './StarRating';

export default function ReviewCard({ review, className = '' }) {
  return (
    <figure
      className={`flex h-full flex-col rounded-2xl bg-cream p-6 text-cocoa shadow-[0_6px_0_rgba(0,0,0,0.28)] sm:p-7 ${className}`}
    >
      <StarRating rating={review.rating} />
      <blockquote className="mt-4 flex-1 font-display text-xl uppercase leading-snug text-brand-red sm:text-2xl">
        &ldquo;{review.quote}&rdquo;
      </blockquote>
      <figcaption className="mt-6 text-sm">
        <span className="block font-bold">{review.name}</span>
        <span className="text-cocoa/70">{review.area}</span>
      </figcaption>
    </figure>
  );
}
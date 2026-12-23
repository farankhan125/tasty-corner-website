import { useState } from 'react';
import ReviewCard from '../ui/ReviewCard';

const tilts = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'];
const MIN_PER_ROW = 8; // enough cards to fill wide screens
const SECONDS_PER_CARD = 7; // higher is slower

const toCard = (review) => ({ ...review, quote: review.review });

function Card({ review, index, hidden, className = '' }) {
  return (
    <li aria-hidden={hidden || undefined} className={`w-72 shrink-0 wrap-anywhere sm:w-80 ${className}`}>
      <ReviewCard review={toCard(review)} className={tilts[index % tilts.length]} />
    </li>
  );
}

function Row({ reviews, reverse }) {
  const [paused, setPaused] = useState(false);

  // Repeat a short row until it is long enough to loop without gaps
  const length = Math.max(reviews.length, MIN_PER_ROW);
  const items = Array.from({ length }, (_, i) => reviews[i % reviews.length]);

  return (
    <div
      className="flex overflow-hidden py-4 motion-reduce:overflow-x-auto"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onPointerCancel={() => setPaused(false)}
    >
      {/* Two identical lists make the loop seamless */}
      {[0, 1].map((copy) => (
        <ul
          key={copy}
          aria-hidden={copy === 1 || undefined}
          className={`flex shrink-0 animate-marquee gap-6 pr-6 motion-reduce:animate-none ${
            copy === 1 ? 'motion-reduce:hidden' : ''
          }`}
          style={{
            animationDuration: `${length * SECONDS_PER_CARD}s`,
            animationDirection: reverse ? 'reverse' : 'normal',
            animationPlayState: paused ? 'paused' : 'running',
          }}
        >
          {items.map((review, i) => (
            <Card
              key={`${review.id}-${i}`}
              review={review}
              index={i}
              hidden={i >= reviews.length}
              className={i >= reviews.length ? 'motion-reduce:hidden' : ''}
            />
          ))}
        </ul>
      ))}
    </div>
  );
}

export default function ReviewWall({ reviews }) {
  // Fewer than 6 reviews: keep the cards still
  if (reviews.length < 6) {
    return (
      <ul className="flex flex-wrap items-stretch justify-center gap-6 px-5">
        {reviews.map((review, i) => (
          <Card key={review.id} review={review} index={i} />
        ))}
      </ul>
    );
  }

  return (
    <div className="space-y-2">
      <Row reviews={reviews.filter((_, i) => i % 2 === 0)} />
      <Row reviews={reviews.filter((_, i) => i % 2 === 1)} reverse />
    </div>
  );
}
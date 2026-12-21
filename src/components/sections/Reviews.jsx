import { reviews, reviewsContent } from '../../data/content';
import AnimatedHeading from '../../motion/AnimatedHeading';
import { Reveal, RevealGroup, RevealItem } from '../../motion/Reveal';
import { EASE_OUT } from '../../motion/tokens';
import ReviewCard from '../ui/ReviewCard';

// A small, different tilt per card. Tilts are subtle on mobile and settle a bit more on desktop.
const tilts = ['-rotate-1 md:-rotate-2', 'rotate-1 md:rotate-1', '-rotate-1 md:rotate-2'];

// Cards land on the board with a little extra turn that settles into their resting tilt.
const card = {
  hidden: { opacity: 0, y: 60, rotate: 5 },
  show: { opacity: 1, y: 0, rotate: 0, transition: { duration: 0.9, ease: EASE_OUT } },
};

export default function Reviews() {
  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="bg-brand-red">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <AnimatedHeading
            id="reviews-heading"
            text={reviewsContent.heading}
            className="font-display text-5xl uppercase leading-[0.98] text-cream sm:text-6xl lg:text-7xl"
          />
          <Reveal as="p" delay={0.3} className="mt-5 text-lg font-semibold text-brand-yellow">
            {reviewsContent.subline}
          </Reveal>
        </div>

        <RevealGroup as="ul" gap={0.15} className="mt-14 grid gap-8 md:grid-cols-3 md:gap-6 lg:gap-10">
          {reviews.map((review, index) => (
            <RevealItem as="li" key={review.id} variants={card}>
              <ReviewCard review={review} className={tilts[index % tilts.length]} />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
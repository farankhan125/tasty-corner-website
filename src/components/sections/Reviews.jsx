import { useEffect, useState } from 'react';
import { reviewsContent } from '../../data/content';
import AnimatedHeading from '../../motion/AnimatedHeading';
import { Reveal } from '../../motion/Reveal';
import { fetchReviews } from '../../services/reviewService';
import ReviewModal from '../reviews/ReviewModal';
import ReviewWall from '../reviews/ReviewWall';
import Button from '../ui/Button';
import StarRating from '../ui/StarRating';

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState('loading');
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchReviews()
      .then((data) => {
        setReviews(data);
        setStatus('ready');
      })
      .catch((error) => {
        console.error(error);
        setStatus('error');
      });
  }, []);

  const addReview = (review) => {
    setReviews((current) => [review, ...current].slice(0, 30));
    setStatus('ready');
  };

  const empty = status === 'ready' && reviews.length === 0;

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="overflow-hidden bg-brand-red">
      <div className="py-16 lg:py-24">
        <div className="mx-auto max-w-2xl px-5 text-center">
          <AnimatedHeading
            id="reviews-heading"
            text={reviewsContent.heading}
            className="font-display text-5xl uppercase leading-[0.98] text-cream sm:text-6xl lg:text-7xl"
          />
          <Reveal as="p" delay={0.3} className="mt-5 text-lg font-semibold text-brand-yellow">
            {reviewsContent.subline}
          </Reveal>
          {!empty && (
            <Button as="button" type="button" onClick={() => setModalOpen(true)} className="mt-6">
              Write a review
            </Button>
          )}
        </div>

        <div className="mt-12">
          {empty ? (
            <div className="mx-5">
              <div className="mx-auto flex max-w-sm -rotate-1 flex-col items-center rounded-2xl bg-cream p-8 text-center text-cocoa shadow-[0_6px_0_rgba(0,0,0,0.28)]">
                <StarRating rating={0} />
                <p className="mt-4 font-display text-2xl uppercase leading-snug text-brand-red">
                  Be the first to tell us how it was
                </p>
                <Button as="button" type="button" variant="red" onClick={() => setModalOpen(true)} className="mt-6">
                  Write a review
                </Button>
              </div>
            </div>
          ) : (
            reviews.length > 0 && <ReviewWall reviews={reviews} />
          )}
        </div>
      </div>

      {modalOpen && <ReviewModal onSubmitted={addReview} onClose={() => setModalOpen(false)} />}
    </section>
  );
}
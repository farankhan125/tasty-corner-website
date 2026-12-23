import { m } from 'motion/react';
import { useState } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useModalDialog } from '../../hooks/useModalDialog';
import { EASE_OUT, SPRING_SOFT } from '../../motion/tokens';
import { submitReview } from '../../services/reviewService';
import Button from '../ui/Button';
import StarPicker from '../ui/StarPicker';
import { CloseIcon } from '../ui/icons';

const STORAGE_KEY = 'tc-last-review';
const DAY_MS = 24 * 60 * 60 * 1000;

// Browser memory: has this visitor reviewed in the last 24 hours?
function reviewedRecently() {
  try {
    return Date.now() - Number(localStorage.getItem(STORAGE_KEY)) < DAY_MS;
  } catch {
    return false;
  }
}

function rememberReview() {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Storage is blocked: the server still enforces the limit
  }
}

const sheet = { from: { y: '100%' }, open: { y: 0 }, exit: { y: '100%' } };
const dialog = {
  from: { opacity: 0, scale: 0.96, y: 16 },
  open: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, y: 10 },
};

const inputClass =
  'mt-2 w-full rounded-xl border border-cocoa/20 bg-white px-4 py-3 text-base text-cocoa focus-visible:outline-2 focus-visible:outline-brand-red';

export default function ReviewModal({ onSubmitted, onClose }) {
  const isDesktop = useMediaQuery('(min-width: 40rem)');
  const { closing, requestClose, dialogProps, handleAnimationComplete } = useModalDialog(onClose);
  const [form, setForm] = useState({ rating: 0, name: '', review: '', website: '' });
  const [status, setStatus] = useState(() => (reviewedRecently() ? 'already' : 'idle'));
  const [error, setError] = useState('');

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const nameLength = [...form.name.trim()].length;
  const reviewLength = [...form.review.trim()].length;
  const ready = form.rating > 0 && nameLength >= 2 && reviewLength >= 10;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!ready || status === 'sending') return;
    setStatus('sending');
    setError('');
    try {
      const saved = await submitReview(form);
      rememberReview();
      if (saved) onSubmitted?.(saved);
      setStatus('done');
    } catch (failure) {
      setError(failure.message);
      setStatus('idle');
    }
  };

  const states = isDesktop ? dialog : sheet;
  const finished = status === 'done' || status === 'already';

  return (
    <m.dialog
      {...dialogProps}
      aria-labelledby="review-title"
      initial={states.from}
      animate={closing ? states.exit : states.open}
      transition={closing ? { duration: 0.22, ease: [0.4, 0, 1, 1] } : isDesktop ? { duration: 0.4, ease: EASE_OUT } : SPRING_SOFT}
      onAnimationComplete={handleAnimationComplete}
      className="modifier-dialog fixed inset-x-0 bottom-0 top-auto m-0 max-h-none w-full max-w-none overflow-clip rounded-t-3xl bg-cream p-0 text-cocoa shadow-2xl backdrop:bg-cocoa/60 backdrop:backdrop-blur-[2px] sm:inset-0 sm:m-auto sm:h-fit sm:max-w-lg sm:rounded-3xl"
    >
      <div className="relative max-h-[92svh] overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 sm:px-7">
        <button
          type="button"
          onClick={requestClose}
          aria-label="Close"
          className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white text-cocoa shadow-md hover:text-brand-red focus-visible:outline-2 focus-visible:outline-brand-red"
        >
          <CloseIcon className="size-5" />
        </button>

        <h2 id="review-title" className="pr-12 font-display text-3xl uppercase leading-none text-brand-red">
          {finished ? 'Thank you!' : 'Write a review'}
        </h2>

        {finished ? (
          <p className="mt-4" role="status">
            {status === 'done'
              ? 'Your review has been posted.'
              : "You've already reviewed us. You can leave another one 24 hours after your last."}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <StarPicker value={form.rating} onChange={(rating) => update('rating', rating)} />

            <label className="block text-sm font-bold">
              Your name
              <input
                type="text"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                maxLength={40}
                autoComplete="name"
                className={inputClass}
              />
            </label>

            <label className="block text-sm font-bold">
              Your review
              <textarea
                value={form.review}
                onChange={(e) => update('review', e.target.value)}
                maxLength={200}
                rows={4}
                className={`${inputClass} resize-none`}
              />
              <span className="block text-right text-xs font-normal text-cocoa/60">
                {form.review.length}/200 (at least 10)
              </span>
            </label>

            {/* Trap field: hidden from people, tempting for bots */}
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={(e) => update('website', e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="sr-only"
            />

            {error && (
              <p role="alert" className="text-sm font-bold text-brand-red">
                {error}
              </p>
            )}

            <Button as="button" type="submit" size="lg" disabled={!ready || status === 'sending'} className="w-full">
              {status === 'sending' ? 'Sending…' : 'Post review'}
            </Button>
          </form>
        )}
      </div>
    </m.dialog>
  );
}
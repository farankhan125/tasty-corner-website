import { m } from 'motion/react';
import { EASE_OUT, SPRING_POP } from '../../motion/tokens';

// A green circle pops in, a ring pulses out of it, and the check mark draws itself.
export default function AnimatedCheck() {
  return (
    <span className="relative mx-auto block size-16">
      <m.span
        className="absolute inset-0 rounded-full border-4 border-brand-green"
        initial={{ scale: 1, opacity: 0.6 }}
        animate={{ scale: 1.9, opacity: 0 }}
        transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.45 }}
        aria-hidden="true"
      />
      <m.span
        className="relative grid size-16 place-items-center rounded-full bg-brand-green text-white shadow-md"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ ...SPRING_POP, delay: 0.1 }}
      >
        <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <m.path
            d="m5 13 4 4L19 7"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.4 }}
          />
        </svg>
      </m.span>
    </span>
  );
}
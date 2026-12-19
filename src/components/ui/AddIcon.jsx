import { AnimatePresence, m } from 'motion/react';
import { CheckIcon, PlusIcon } from './icons';

// The "+" turns into a check mark (and back) with a quick spin and scale.
export default function AddIcon({ added, className = 'size-5' }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.span
        key={added ? 'check' : 'plus'}
        className="grid place-items-center"
        initial={{ scale: 0.4, rotate: -90, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        exit={{ scale: 0.4, rotate: 90, opacity: 0 }}
        transition={{ duration: 0.15 }}
      >
        {added ? <CheckIcon className={className} /> : <PlusIcon className={className} />}
      </m.span>
    </AnimatePresence>
  );
}
import { AnimatePresence, m } from 'motion/react';
import { EASE_OUT } from './tokens';

// Smoothly expands / collapses its content (height + fade). The small padding keeps focus outlines
// from being clipped by the overflow.
export default function Collapse({ show, children, className = '' }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <m.div
          key="collapse"
          className={`-mx-1.5 -my-1.5 overflow-hidden px-1.5 py-1.5 ${className}`}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
        >
          {children}
        </m.div>
      )}
    </AnimatePresence>
  );
}
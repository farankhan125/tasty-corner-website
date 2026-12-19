import { AnimatePresence, m } from 'motion/react';

// Cross-fades text (or any inline content) when `id` changes, e.g. "Delivery fee" -> "Collection".
export default function TextSwap({ id, children, className = '' }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.span
        key={id}
        className={`inline-block ${className}`}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.16 }}
      >
        {children}
      </m.span>
    </AnimatePresence>
  );
}
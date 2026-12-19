import { AnimatePresence, m } from 'motion/react';
import { useLocation } from 'react-router-dom';
import { EASE_OUT } from './tokens';

// The old page fades out quickly, we jump to the top while nothing is visible, then the new page rises in.
// Keyed by path, so hash links (#contact) on the same page don't replay it.
export default function PageTransition({ children }) {
  const { pathname } = useLocation();
  return (
    <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
      <m.div
        key={pathname}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } }}
        exit={{ opacity: 0, y: -8, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}
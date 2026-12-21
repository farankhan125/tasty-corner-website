import { LazyMotion, MotionConfig } from 'motion/react';
import { useEffect } from 'react';

const loadFeatures = () => import('./features.js').then((module) => module.default);

// - reducedMotion="user": people who turn on "reduce motion" get fades and instant changes, no movement.
// - LazyMotion: the animation engine is downloaded separately so it never delays the first paint.
export default function MotionProvider({ children }) {
  // Quietly fetch the menu page's extra animation code once the browser is idle, so opening it is instant.
  useEffect(() => {
    const prefetch = () => import('./featuresMax.js');
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(prefetch, 2500);
    return () => clearTimeout(id);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadFeatures} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
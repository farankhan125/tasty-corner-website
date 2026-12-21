import { LazyMotion } from 'motion/react';

const loadMax = () => import('./featuresMax.js').then((module) => module.default);

// Wrap the parts of a page that use `layout` / `layoutId`.
export default function MaxMotion({ children }) {
  return (
    <LazyMotion features={loadMax} strict>
      {children}
    </LazyMotion>
  );
}
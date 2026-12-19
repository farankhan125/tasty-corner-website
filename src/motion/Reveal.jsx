import { m } from 'motion/react';
import { EASE_OUT, VIEWPORT, fadeUp, stagger } from './tokens';

// What each animated property settles to.
const RESTING = { opacity: 1, y: 0, x: 0, scale: 1, rotate: 0 };

// Fades and slides one element in when it scrolls into view (once).
export function Reveal({ as = 'div', from = { opacity: 0, y: 24 }, delay = 0, duration = 0.7, className, children, ...rest }) {
  const Tag = m[as];
  const to = Object.fromEntries(Object.keys(from).map((key) => [key, RESTING[key]]));
  return (
    <Tag
      className={className}
      initial={from}
      whileInView={to}
      viewport={VIEWPORT}
      transition={{ duration, ease: EASE_OUT, delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// A parent that reveals its <RevealItem> children one after another.
export function RevealGroup({ as = 'div', gap = 0.08, delay = 0, className, children, ...rest }) {
  const Tag = m[as];
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={stagger(gap, delay)}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export function RevealItem({ as = 'div', y = 24, variants, className, children, ...rest }) {
  const Tag = m[as];
  return (
    <Tag className={className} variants={variants ?? fadeUp(y)} {...rest}>
      {children}
    </Tag>
  );
}
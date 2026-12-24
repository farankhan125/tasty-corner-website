import { m, useReducedMotion } from 'motion/react';

const seeds = [[140, 128, -30], [178, 112, 10], [222, 118, -15], [260, 134, 30], [200, 142, 0], [118, 154, 15], [284, 160, -20], [164, 156, 35], [240, 158, -35]];

// Listed bottom to top: each layer drops after the one before and sits over it.
const layers = [
  <path key="bun-bottom" d="M70 252H330Q330 292 290 292H110Q70 292 70 252Z" fill="#e0953f" />,
  <rect key="patty" x="62" y="218" width="276" height="36" rx="18" fill="#6b3320" />,
  <path key="cheese" d="M68 208H332V222H300L282 246L264 222H150L128 254L108 222H68Z" fill="var(--color-brand-yellow)" strokeLinejoin="round" />,
  <rect key="tomato" x="74" y="192" width="252" height="18" rx="9" fill="var(--color-coral)" />,
  <path key="lettuce" d={`M58 180H342V190${'q-17.75 24 -35.5 0'.repeat(8)}Z`} fill="var(--color-brand-green)" />,
  <g key="bun-top">
    <path d="M66 182C66 70 334 70 334 182Z" fill="#eaa348" />
    {seeds.map(([x, y, angle]) => (
      <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="7" ry="3.5" transform={`rotate(${angle} ${x} ${y})`} fill="var(--color-cream)" />
    ))}
  </g>,
];

export const BUILD_SECONDS = 0.2 + layers.length * 0.25;

export default function BurgerBuild({ className = '' }) {
  const reduceMotion = useReducedMotion();

  return (
    <svg viewBox="40 80 320 224" className={`overflow-visible ${className}`} aria-hidden="true">
      <ellipse cx="200" cy="294" rx="150" ry="9" fill="#000" opacity="0.2" />
      {layers.map((layer, index) => (
        <m.g
          key={layer.key}
          initial={reduceMotion ? false : { y: -280, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.2 + index * 0.25 }}
        >
          {layer}
        </m.g>
      ))}
    </svg>
  );
}
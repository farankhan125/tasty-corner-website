// Shared motion values, so every animation on the site moves the same way.
export const EASE_OUT = [0.16, 1, 0.3, 1]; // fast start, long soft landing: used for almost everything
export const EASE_IN_OUT = [0.65, 0, 0.35, 1];

export const SPRING_POP = { type: 'spring', stiffness: 520, damping: 22, mass: 0.8 }; // small things that "pop"
export const SPRING_SOFT = { type: 'spring', stiffness: 260, damping: 28 }; // panels, rings, layout moves

export const VIEWPORT = { once: true, amount: 0.2 }; // scroll reveals play once, when 20% is visible

// Variants for staggered groups. Parent uses `stagger`, children use `fadeUp`.
export const stagger = (gap = 0.08, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});

export const fadeUp = (y = 24, duration = 0.7) => ({
  hidden: { opacity: 0, y },
  show: { opacity: 1, y: 0, transition: { duration, ease: EASE_OUT } },
});
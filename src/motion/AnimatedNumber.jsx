import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

// Counts smoothly from the old value to the new one. Screen readers should read the final value elsewhere.
export default function AnimatedNumber({ value, format = String, duration = 450, className = '' }) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const shown = useRef(value);

  useEffect(() => {
    if (reduceMotion || shown.current === value) {
      shown.current = value;
      setDisplay(value);
      return undefined;
    }
    const startValue = shown.current;
    const startTime = performance.now();
    let frame;
    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - (1 - progress) ** 3; // ease-out cubic
      shown.current = Math.round(startValue + (value - startValue) * eased);
      setDisplay(shown.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration, reduceMotion]);

  return <span className={`tabular-nums ${className}`}>{format(display)}</span>;
}
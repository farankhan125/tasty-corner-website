import { m, useReducedMotion } from 'motion/react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { categoriesById } from '../data/menu';
import { FlyContext } from './flyContext';
import { flightState } from './flightState';

const SIZE = 52;
const DURATION = 0.8;

const center = (element) => {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
};

const isOnScreen = (element) => {
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
};

// The navbar cart if it is on screen, otherwise the basket bar, otherwise where the basket bar will appear.
function findTarget() {
  const navbar = document.querySelector('[data-cart-target="navbar"]');
  if (navbar && isOnScreen(navbar)) return center(navbar);
  const basket = document.querySelector('[data-cart-target="basket"]');
  if (basket && isOnScreen(basket)) return center(basket);
  const barWidth = Math.min(448, window.innerWidth - 32);
  return { x: (window.innerWidth - barWidth) / 2 + 30, y: window.innerHeight - 46 };
}

function Flight({ from, to, emoji, tint, delay, onDone }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return (
    <m.div
      className={`absolute grid place-items-center rounded-full text-3xl shadow-xl ring-2 ring-white ${tint}`}
      style={{ left: from.x - SIZE / 2, top: from.y - SIZE / 2, width: SIZE, height: SIZE }}
      initial={{ x: 0, y: 0, scale: 0.5, opacity: 0 }}
      animate={{
        x: [0, dx * 0.55, dx],
        y: [0, dy * 0.45 - 90, dy], // rises in an arc, then drops into the cart
        scale: [0.5, 1.05, 0.35],
        opacity: [0, 1, 1, 0.6],
      }}
      transition={{ duration: DURATION, delay, ease: [0.45, 0, 0.35, 1], times: [0, 0.4, 1] }}
      onAnimationComplete={onDone}
    >
      {emoji}
    </m.div>
  );
}

export default function FlyProvider({ children }) {
  const reduceMotion = useReducedMotion();
  const [flights, setFlights] = useState([]);
  const nextId = useRef(0);

  const fly = useCallback(
    (element, item, { delay = 0 } = {}) => {
      if (reduceMotion || !element) return;
      const category = categoriesById[item.categoryId];
      const id = (nextId.current += 1);
      flightState.until = performance.now() + (DURATION + delay) * 1000;
      setFlights((current) => [
        ...current,
        { id, from: center(element), to: findTarget(), emoji: category?.emoji ?? '🍔', tint: category?.tint ?? 'bg-[#fde3c4]', delay },
      ]);
    },
    [reduceMotion],
  );

  const remove = useCallback((id) => setFlights((current) => current.filter((flight) => flight.id !== id)), []);
  const value = useMemo(() => fly, [fly]);

  return (
    <FlyContext.Provider value={value}>
      {children}
      {createPortal(
        <div className="pointer-events-none fixed inset-0 z-[60]" aria-hidden="true">
          {flights.map((flight) => (
            <Flight key={flight.id} {...flight} onDone={() => remove(flight.id)} />
          ))}
        </div>,
        document.body,
      )}
    </FlyContext.Provider>
  );
}
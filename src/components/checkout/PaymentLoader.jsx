import { m } from 'motion/react';

// Three dots in the brand colours, bouncing one after another.
const DOTS = ['bg-brand-red', 'bg-brand-yellow', 'bg-maroon'];

export default function PaymentLoader({ text = 'Just a moment…' }) {
  return (
    <div role="status" className="flex flex-col items-center gap-5 py-12">
      <div className="flex h-10 items-end gap-3" aria-hidden="true">
        {DOTS.map((color, index) => (
          <m.span
            key={color}
            className={`h-4 w-4 rounded-full shadow-[0_3px_0_rgba(0,0,0,0.2)] ${color}`}
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 0.8, ease: 'easeInOut', repeat: Infinity, delay: index * 0.15 }}
          />
        ))}
      </div>
      <p className="font-display text-2xl uppercase text-brand-red">{text}</p>
    </div>
  );
}

import { Reveal } from '../../motion/Reveal';
import TextSwap from '../../motion/TextSwap';

// Each step slides in as the page opens (the first two straight away, the rest as you scroll to them).
export default function CheckoutSection({ step, title, children }) {
  const id = `checkout-step-${step}`;
  return (
    <Reveal
      as="section"
      aria-labelledby={id}
      from={{ opacity: 0, y: 28 }}
      delay={Math.min(step - 1, 1) * 0.1}
      className="rounded-2xl border border-cocoa/10 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 id={id} className="flex items-center gap-3 font-display text-2xl uppercase text-brand-red">
        <span className="grid size-8 place-items-center rounded-full bg-brand-red font-sans text-sm font-bold text-cream">
          {step}
        </span>
        <TextSwap id={title}>{title}</TextSwap>
      </h2>
      <div className="mt-5">{children}</div>
    </Reveal>
  );
}
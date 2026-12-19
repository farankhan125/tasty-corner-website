import { RevealItem } from '../../motion/Reveal';

export default function HoursRow({ label, value }) {
  return (
    <RevealItem y={14} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-cream/30 py-3.5">
      <dt className="font-display text-xl uppercase text-cream">{label}</dt>
      <dd className="text-right text-cream/90">{value}</dd>
    </RevealItem>
  );
}
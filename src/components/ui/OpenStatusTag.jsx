import { m } from 'motion/react';
import { useOpenStatus } from '../../hooks/useOpenStatus';
import { SPRING_POP } from '../../motion/tokens';

export default function OpenStatusTag({ hours, timeZone, className = '' }) {
  const { isOpen, label } = useOpenStatus(hours, timeZone);

  return (
    <m.span
      role="status"
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ ...SPRING_POP, delay: 0.5 }}
      className={`inline-flex items-center gap-2 rounded-full bg-brand-red px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-cream shadow-lg ${className}`}
    >
      <span
        className={`size-2 rounded-full ${isOpen ? 'bg-brand-yellow' : 'bg-cream/50'}`}
        aria-hidden="true"
      />
      {label}
    </m.span>
  );
}
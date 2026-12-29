import { PinIcon } from '../ui/icons';

const icon = (path) => function Icon({ className = 'size-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={path} />
    </svg>
  );
};

export const SLOT_ICONS = {
  home: icon('M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6'),
  work: icon('M3 8h18v12H3zM8 8V5h8v3M3 13h18'),
  other: PinIcon,
};

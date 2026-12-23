import { m } from 'motion/react';
import { SPRING_SOFT } from '../../motion/tokens';

const options = [
  { value: 'address', label: 'Address' },
  { value: 'eircode', label: 'Eircode' },
];

// A pill-shaped switch: a red track with a cream thumb that slides to the chosen side.
// Real radio buttons underneath, so keyboard (arrow keys) and screen readers work.
export default function AddressTypeToggle({ value, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">Give us your address or your Eircode</legend>
      <div className="relative grid grid-cols-2 rounded-full bg-brand-red p-1.5 shadow-[0_3px_0_rgba(0,0,0,0.25)]">
        <m.span
          aria-hidden="true"
          className="absolute inset-y-1.5 left-1.5 w-[calc(50%-0.375rem)] rounded-full bg-cream shadow-md"
          initial={false}
          animate={{ x: value === 'eircode' ? '100%' : '0%' }}
          transition={SPRING_SOFT}
        />
        {options.map((option) => (
          <label
            key={option.value}
            className={`relative z-10 cursor-pointer rounded-full py-3 text-center text-sm font-bold uppercase tracking-wide transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-yellow ${
              value === option.value ? 'text-brand-red' : 'text-cream'
            }`}
          >
            <input
              type="radio"
              name="addressMode"
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
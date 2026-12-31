import { m } from 'motion/react';
import { EASE_OUT, fadeUp, stagger } from '../../motion/tokens';

const boxClass = 'mt-2 rounded-xl border-2 bg-white px-4 py-3 text-sm';

export default function EircodeResults({ status, addresses, selected, onSelect, error }) {
  if (status === 'idle') return null;

  if (status === 'loading') {
    return (
      <p role="status" className="mt-2 text-sm text-cocoa/70">
        Finding your address…
      </p>
    );
  }

  if (status === 'empty' || status === 'error') {
    return (
      <p role="status" className="mt-2 text-sm font-semibold text-brand-red">
        {status === 'empty' ? "We couldn't find that Eircode." : "We couldn't look up your address just now."}{' '}
        Please check it, or switch to Address and type it in.
      </p>
    );
  }

  if (addresses.length === 1) {
    return (
      <m.p role="status" className={`${boxClass} border-cocoa/15`} variants={fadeUp(10, 0.4)} initial="hidden" animate="show">
        {addresses[0]}
      </m.p>
    );
  }

  return (
    // Opens smoothly, with the addresses rising in one after another.
    <m.fieldset
      className="mt-3 overflow-hidden"
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      transition={{ duration: 0.4, ease: EASE_OUT }}
    >
      <legend className="text-sm font-bold">Select your address</legend>
      <m.div
        className="mt-2 max-h-64 space-y-2 overflow-y-auto p-1"
        variants={stagger(0.04, 0.05)}
        initial="hidden"
        animate="show"
      >
        {addresses.map((address, index) => (
          <m.label
            key={address}
            variants={fadeUp(10, 0.4)}
            className={`${boxClass} flex cursor-pointer items-start gap-3 ${
              selected === address ? 'border-brand-red' : 'border-cocoa/15 hover:border-cocoa/30'
            }`}
          >
            <input
              id={index === 0 ? 'field-eircodeAddress' : undefined}
              type="radio"
              name="eircodeAddress"
              checked={selected === address}
              onChange={() => onSelect(address)}
              className="mt-0.5 size-4 shrink-0 accent-brand-red"
            />
            <span>{address}</span>
          </m.label>
        ))}
      </m.div>
      {error && <p className="mt-1.5 text-sm font-semibold text-brand-red">{error}</p>}
    </m.fieldset>
  );
}
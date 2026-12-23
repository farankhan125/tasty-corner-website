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
      <p role="status" className={`${boxClass} border-cocoa/15`}>
        {addresses[0]}
      </p>
    );
  }

  return (
    <fieldset className="mt-3">
      <legend className="text-sm font-bold">Select your address</legend>
      <div className="mt-2 max-h-64 space-y-2 overflow-y-auto p-1">
        {addresses.map((address, index) => (
          <label
            key={address}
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
          </label>
        ))}
      </div>
      {error && <p className="mt-1.5 text-sm font-semibold text-brand-red">{error}</p>}
    </fieldset>
  );
}
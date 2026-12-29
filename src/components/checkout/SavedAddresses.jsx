import { useState } from 'react';
import { SLOT_ICONS } from '../account/slotIcons';
import Button from '../ui/Button';
import { CheckIcon } from '../ui/icons';

const SlotIcon = ({ slot }) => {
  const Icon = SLOT_ICONS[slot];
  return <Icon className="size-5" />;
};

const toConfirmed = (a) => ({
  label: a.address,
  landmark: a.landmark ?? '',
  savedId: a.id,
  distanceKm: Number(a.distanceKm),
  details: {},
});

// The list arrives last used first, so the first one is preselected.
// With onConfirm (the pop-up) a button confirms; with onSelect (checkout) a tap applies.
export default function SavedAddresses({ addresses, selectedId, onSelect, onConfirm, onDifferent }) {
  const [picked, setPicked] = useState(addresses[0].id);
  const current = onSelect ? selectedId : picked;

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-bold">Your saved addresses</legend>
      {addresses.map((a) => (
        <label key={a.id}
          className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-red ${
            current === a.id ? 'border-brand-red bg-cream' : 'border-cocoa/15 bg-white hover:border-cocoa/30'
          }`}>
          <input type="radio" name={onSelect ? 'saved-checkout' : 'saved-popup'} className="sr-only"
            checked={current === a.id}
            onChange={() => (onSelect ? onSelect(toConfirmed(a)) : setPicked(a.id))} />
          <span className={`grid size-10 shrink-0 place-items-center rounded-full transition-colors ${current === a.id ? 'bg-brand-red text-cream' : 'bg-brand-yellow text-cocoa'}`}>
            <SlotIcon slot={a.slot} />
          </span>
          <span className="min-w-0 flex-1 break-words text-sm">
            <span className="block font-bold capitalize">{a.slot}</span>
            {a.address}
          </span>
          <CheckIcon className={`size-5 shrink-0 text-brand-red transition ${current === a.id ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`} />
        </label>
      ))}
      <button type="button" onClick={onDifferent}
        className="text-sm font-bold text-brand-red underline underline-offset-4">
        Use a different address
      </button>
      {onConfirm && (
        <Button as="button" type="button" size="lg" className="!mt-4 w-full"
          onClick={() => onConfirm(toConfirmed(addresses.find((a) => a.id === picked) ?? addresses[0]))}>
          Deliver here
        </Button>
      )}
    </fieldset>
  );
}

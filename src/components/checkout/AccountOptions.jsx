import Collapse from '../../motion/Collapse';
import { SLOT_ICONS } from '../account/slotIcons';

export default function AccountOptions({ showSave, save, onSave, showLabel, label, onLabel }) {
  return (
    <>
      <Collapse show={showSave}>
        <label className={`mt-4 flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 transition-colors ${save ? 'border-brand-red bg-cream' : 'border-cocoa/15'}`}>
          <span className="min-w-0 flex-1">
            <span className="block font-bold">Save my details for next time</span>
            <span className="block text-sm text-cocoa/70">Faster checkout, order history and reorder.</span>
          </span>
          <input type="checkbox" role="switch" className="peer sr-only" checked={save}
            onChange={(event) => onSave(event.target.checked)} />
          <span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-cocoa/20 transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-brand-red peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-red" />
        </label>
      </Collapse>
      <Collapse show={showLabel}>
        <div role="group" aria-label="Save this address as" className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-bold">Save this address as</span>
          {['home', 'work'].map((slot) => {
            const Icon = SLOT_ICONS[slot];
            return (
              <button key={slot} type="button" aria-pressed={label === slot}
                onClick={() => onLabel(label === slot ? null : slot)}
                className={`flex items-center gap-2 rounded-full border-2 px-4 py-2 font-bold capitalize transition active:scale-95 ${label === slot ? 'border-brand-red bg-brand-red text-cream' : 'border-cocoa/15 hover:border-cocoa/30'}`}>
                <Icon className="size-4" /> {slot}
              </button>
            );
          })}
        </div>
      </Collapse>
    </>
  );
}

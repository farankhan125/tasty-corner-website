import { LIMITS } from '../../data/limits';
import { m } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import Collapse from '../../motion/Collapse';
import { fadeUp, stagger } from '../../motion/tokens';
import { fetchPlaceLocation, fetchSuggestions } from '../../services/placesService';
import FormField from './FormField';

const MIN_CHARS = 5;
const WAIT_MS = 500;

export default function AddressAutocomplete({ value, onType, onSelect, onBlur, error }) {
  const [query, setQuery] = useState(''); // only what the customer types
  const [result, setResult] = useState({ query: '', items: [], failed: false });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pickFailed, setPickFailed] = useState(false);
  const token = useRef(null); // groups one search for Google's billing
  const latestPick = useRef(0);

  const text = query.trim();

  useEffect(() => {
    if (text.length < MIN_CHARS) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      token.current ??= crypto.randomUUID();
      try {
        const items = await fetchSuggestions(text, token.current, { signal: controller.signal });
        if (!controller.signal.aborted) setResult({ query: text, items, failed: false });
      } catch (failure) {
        if (controller.signal.aborted) return;
        console.error(failure);
        setResult({ query: text, items: [], failed: true });
      }
    }, WAIT_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text]);

  const current = text.length >= MIN_CHARS && result.query === text;
  const items = current ? result.items : [];
  const expanded = open && items.length > 0;

  const type = (event) => {
    latestPick.current += 1;
    setQuery(event.target.value);
    setOpen(true);
    setActive(-1);
    setPickFailed(false);
    onType(event.target.value); // also clears an earlier selection
  };

  const pick = async (item) => {
    const pickId = ++latestPick.current;
    const session = token.current;
    token.current = null;
    setQuery('');
    setOpen(false);
    onType(item.text);
    try {
      const location = await fetchPlaceLocation(item.id, session);
      if (pickId === latestPick.current) onSelect(item.text, location, item.id);
    } catch (failure) {
      console.error(failure);
      if (pickId === latestPick.current) setPickFailed(true);
    }
  };

  const handleKeyDown = (event) => {
    if (!expanded) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((index) => (index < 0 && step < 0 ? items.length - 1 : (index + step + items.length) % items.length));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (items[active]) pick(items[active]);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div>
      <FormField name="address" label="Address" error={error} hint="Start typing, then choose your address from the list.">
        {(props) => (
          <input maxLength={LIMITS.address}
            {...props}
            type="text"
            role="combobox"
            aria-expanded={expanded}
            aria-controls="address-suggestions"
            aria-activedescendant={expanded && active >= 0 ? `address-option-${active}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            placeholder="12 Main Street, Clonmel"
            value={value}
            onChange={type}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              setOpen(false);
              onBlur();
            }}
          />
        )}
      </FormField>

      {/* Slides open, with the suggestions rising in one after another. */}
      <Collapse show={expanded}>
        <div className="mt-2 overflow-hidden rounded-xl border-2 border-cocoa/15 bg-white text-sm">
          <m.ul
            id="address-suggestions"
            role="listbox"
            aria-label="Address suggestions"
            variants={stagger(0.05, 0.05)}
            initial="hidden"
            animate="show"
          >
            {items.map((item, index) => (
              <m.li
                key={item.id}
                variants={fadeUp(10, 0.4)}
                id={`address-option-${index}`}
                role="option"
                aria-selected={index === active}
                onMouseDown={(event) => event.preventDefault()} // keep focus in the field
                onClick={() => pick(item)}
                className={`cursor-pointer px-4 py-3 hover:bg-cream ${index === active ? 'bg-cream' : ''}`}
              >
                {item.text}
              </m.li>
            ))}
          </m.ul>
          <p translate="no" className="px-4 py-1.5 text-right text-xs text-[#5e5e5e]">
            Google Maps
          </p>
        </div>
      </Collapse>

      {((current && (result.failed || result.items.length === 0)) || pickFailed) && (
        <p role="status" className="mt-2 text-sm font-semibold text-brand-red">
          We couldn't find that address. Try your Eircode, choose collection or call us.
        </p>
      )}
    </div>
  );
}
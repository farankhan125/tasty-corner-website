import { m, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import Collapse from '../../motion/Collapse';
import { allergenLabels } from '../../data/menu';
import { fadeUp, SPRING_POP } from '../../motion/tokens';
import { formatPrice } from '../../utils/formatPrice';
import { countSelected, groupInstruction } from '../../utils/modifiers';
import { CheckIcon, MinusIcon, PlusIcon } from '../ui/icons';

const rowBase =
  'flex items-center justify-between gap-3 rounded-xl border-2 bg-white px-4 py-3 transition-colors duration-200';

const tagBase = 'rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide';

// "+ €1.50" for paid extras, the full price (€11.00) for sizes, nothing when free.
function priceText(option, group, basePrice) {
  if (option.freeText) return option.freeText;
  if (option.shownPrice != null) return formatPrice(option.shownPrice);
  if (group.showPrices) return formatPrice(basePrice + option.priceDelta);
  return option.priceDelta ? `+ ${formatPrice(option.priceDelta)}` : null;
}

function OptionName({ option }) {
  const allergens = allergenLabels(option.allergens);
  return (
    <span className="min-w-0">
      <span className="block font-semibold">{option.name}</span>
      {allergens.length > 0 && <span className="block text-xs leading-snug text-cocoa/60">{allergens.join(', ')}</span>}
    </span>
  );
}

// "Required" turns into a green "Done" with a little pop once the group is complete.
function StatusTag({ required, complete }) {
  if (!required) return <span className={`${tagBase} bg-cocoa/10 text-cocoa/70`}>Optional</span>;
  return (
    <m.span
      key={complete ? 'done' : 'required'}
      initial={{ scale: 0.8, opacity: 0.6 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={SPRING_POP}
      className={`${tagBase} flex items-center gap-1 ${complete ? 'bg-brand-green text-white' : 'bg-brand-red text-cream'}`}
    >
      {complete && <CheckIcon className="size-3" strokeWidth={3} />}
      {complete ? 'Done' : 'Required'}
    </m.span>
  );
}

// Pick one (radio), or optionally one (checkbox), or tick several (checklist).
function ChoiceOption({ group, option, basePrice, checked, disabled = false, onSelect }) {
  const type = group.type === 'checklist' ? 'checkbox' : group.min > 0 ? 'radio' : 'checkbox';
  const price = priceText(option, group, basePrice);
  return (
    <li>
      <label
        className={`group/opt relative ${rowBase} ${
          disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
        } has-[:checked]:border-brand-red has-[:checked]:shadow-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-red ${
          checked ? 'border-brand-red' : disabled ? 'border-transparent' : 'border-transparent hover:border-cocoa/20'
        }`}
      >
        <span className="flex items-center gap-3">
          <input
            type={type}
            name={group.id}
            checked={checked}
            disabled={disabled}
            onChange={() => onSelect(group, option)}
            className="peer sr-only"
          />
          <span
            className={`grid size-5 shrink-0 place-items-center border-2 border-cocoa/30 transition-colors duration-200 group-has-[:checked]/opt:border-brand-red group-has-[:checked]/opt:bg-brand-red ${
              type === 'radio' ? 'rounded-full' : 'rounded-md'
            }`}
            aria-hidden="true"
          >
            <CheckIcon
              className="size-3 scale-50 text-cream opacity-0 transition-[opacity,transform,scale] duration-200 group-has-[:checked]/opt:scale-100 group-has-[:checked]/opt:opacity-100"
              strokeWidth={3}
            />
          </span>
          <OptionName option={option} />
        </span>
        {price && <span className="shrink-0 text-sm font-semibold text-cocoa/70">{price}</span>}
      </label>
    </li>
  );
}

function StepperOption({ group, option, basePrice, quantity, atMax, onChange }) {
  const price = priceText(option, group, basePrice);
  return (
    <li className={`${rowBase} ${quantity > 0 ? 'border-brand-red shadow-sm' : 'border-transparent'}`}>
      <div className="min-w-0">
        <OptionName option={option} />
        {price && <p className="text-sm text-cocoa/70">{price}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        {quantity > 0 && (
          <>
            <m.button
              type="button"
              onClick={() => onChange(group, option, -1)}
              aria-label={`Remove one ${option.name}`}
              whileTap={{ scale: 0.85 }}
              className="grid size-8 place-items-center rounded-full border-2 border-cocoa/20 bg-white text-cocoa transition-colors hover:border-brand-red hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
            >
              <MinusIcon className="size-4" />
            </m.button>
            <m.span
              key={quantity}
              className="inline-block w-5 text-center font-bold"
              initial={{ scale: 1.4 }}
              animate={{ scale: 1 }}
              transition={SPRING_POP}
              aria-live="polite"
            >
              {quantity}
            </m.span>
          </>
        )}
        <m.button
          type="button"
          onClick={() => onChange(group, option, 1)}
          disabled={atMax}
          aria-label={`Add one ${option.name}`}
          whileTap={{ scale: 0.85 }}
          className="grid size-8 place-items-center rounded-full bg-brand-yellow text-cocoa shadow-[0_2px_0_rgba(0,0,0,0.2)] transition-colors hover:bg-[#ffd83d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red disabled:cursor-not-allowed disabled:bg-cocoa/10 disabled:shadow-none disabled:hover:bg-cocoa/10"
        >
          <PlusIcon className="size-4" />
        </m.button>
      </div>
    </li>
  );
}

export default function ModifierGroup({ group, basePrice, chosen, onSelect, onToggle, onChange }) {
  const count = countSelected(chosen);
  const required = group.min > 0;
  const complete = count >= group.min;
  const atMax = count >= group.max;
  const headingId = `modifier-group-${group.id}`;
  const infoId = `${headingId}-info`;
  const panelId = `${headingId}-panel`;

  const reduceMotion = useReducedMotion();
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const [open, setOpen] = useState(required);
  const [wasComplete, setWasComplete] = useState(complete);

  // React only when completion changes, so default selections don't collapse a group on first render
  if (complete !== wasComplete) {
    setWasComplete(complete);
    if (required) setOpen(!complete);
  }

  // If the focused option is being hidden, keep keyboard focus on the group's header
  useEffect(() => {
    if (!open && panelRef.current?.contains(document.activeElement)) buttonRef.current.focus();
  }, [open]);

  const options = (
    <ul className="mt-3 space-y-2" role={group.type === 'single' && required ? 'radiogroup' : undefined} aria-labelledby={headingId}>
      {group.options.map((option) => {
        if (group.type === 'multiple') {
          return (
            <StepperOption
              key={option.id}
              group={group}
              option={option}
              basePrice={basePrice}
              quantity={chosen[option.id] ?? 0}
              atMax={atMax}
              onChange={onChange}
            />
          );
        }
        const checked = (chosen[option.id] ?? 0) > 0;
        return (
          <ChoiceOption
            key={option.id}
            group={group}
            option={option}
            basePrice={basePrice}
            checked={checked}
            disabled={group.type === 'checklist' && atMax && !checked}
            onSelect={group.type === 'checklist' ? onToggle : onSelect}
          />
        );
      })}
    </ul>
  );

  return (
    <m.section aria-labelledby={headingId} variants={fadeUp(14, 0.5)}>
      <h3>
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-controls={panelId}
          aria-labelledby={headingId}
          aria-describedby={infoId}
          className="flex w-full items-start justify-between gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
        >
          <span>
            <span id={headingId} className="block font-display text-xl uppercase leading-tight text-brand-red">
              {group.title}
            </span>
            <span className="mt-0.5 block text-sm text-cocoa/70">{groupInstruction(group)}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            <span id={infoId} className="flex items-center gap-2">
              {group.type !== 'single' && (
                <span className="text-sm font-bold">
                  {count} of {group.max}
                </span>
              )}
              <StatusTag required={required} complete={complete} />
            </span>
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
              className={`size-5 text-cocoa/60 transition-transform duration-300 motion-reduce:transition-none ${
                open ? 'rotate-180' : ''
              }`}
            >
              <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
      </h3>

      <div id={panelId} ref={panelRef}>
        {reduceMotion ? open && options : <Collapse show={open}>{options}</Collapse>}
      </div>
    </m.section>
  );
}
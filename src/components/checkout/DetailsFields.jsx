import { AnimatePresence, m } from 'motion/react';
import { useState } from 'react';
import { SPRING_POP } from '../../motion/tokens';
import { applyFormat, formatName, formatPhone, isLandline } from '../../utils/customerFields';
import { CheckIcon, PhoneIcon, UserIcon } from '../ui/icons';
import FormField from './FormField';
import { LIMITS } from '../../data/limits';

// An input with an icon on the left and an optional tick on the right.
function IconInput({ icon: Icon, done, format, field, ...props }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-brand-red" />
      <input {...props} {...field} className={`${props.className} !px-11`}
        onChange={(event) => {
          applyFormat(event.target, format);
          field.onChange(event);
        }} />
      <AnimatePresence>
        {done && (
          <m.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={SPRING_POP}
            className="absolute right-3 top-1/2 -mt-3 grid size-6 place-items-center rounded-full bg-green-700 text-white">
            <CheckIcon className="size-4" />
          </m.span>
        )}
      </AnimatePresence>
    </div>
  );
}

const MODES = [
  ['move', 'Move my account to this number', 'You’ll log in with it from now on.'],
  ['once', 'Use it for this order only', 'Your login number stays the same.'],
];

export default function DetailsFields({
  loggedIn, name, phone, validNumber, bind, error, accountPhone, phoneMode, onPhoneMode, onCancel,
}) {
  const [changing, setChanging] = useState(false);
  const summary = loggedIn && name.trim().length > 1 && !changing && !error('name') && !error('phone');
  const changed = loggedIn && phone !== accountPhone;

  const nameField = (
    <FormField name="name" label="Full name" error={error('name')}>
      {(props) => (
        <IconInput {...props} icon={UserIcon} format={formatName} field={bind('name')} type="text"
          autoComplete="name" placeholder="Your name" maxLength={LIMITS.name} autoCapitalize="words" autoFocus={changing} />
      )}
    </FormField>
  );

  const phoneField = (
    <FormField name="phone" label="Phone number" error={error('phone')}
      hint={!loggedIn && validNumber
        ? `We’ll ${isLandline(phone) ? 'call you with' : 'text you'} a code when you place the order.`
        : undefined}>
      {(props) => (
        <IconInput {...props} icon={PhoneIcon} done={validNumber} format={formatPhone} field={bind('phone')}
          type="tel" inputMode="numeric" autoComplete="tel" placeholder="0871234567" />
      )}
    </FormField>
  );

  const modeChoice = changed && (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-semibold">We’ll {isLandline(phone) ? 'call' : 'text'} the new number with a code. Then:</legend>
      {MODES.map(([mode, title, text]) => (
        <label key={mode} className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-3 text-sm transition-colors ${
          phoneMode === mode ? 'border-brand-red bg-cream' : 'border-cocoa/15'}`}>
          <input type="radio" name="phone-mode" className="mt-1 accent-brand-red"
            checked={phoneMode === mode} onChange={() => onPhoneMode(mode)} />
          <span><span className="block font-bold">{title}</span><span className="text-cocoa/70">{text}</span></span>
        </label>
      ))}
    </fieldset>
  );

  if (loggedIn) {
    return (
      <div className="sm:col-span-2">
        {summary ? (
          <m.div initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={SPRING_POP}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-red to-[#7a1f18] p-5 text-cream shadow-lg">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
              className="pointer-events-none absolute -bottom-6 -right-4 size-32 -rotate-12 opacity-10">
              <path d="M4 10a8 6 0 0 1 16 0zM3 13.5h18M4 17h16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" />
            </svg>
            <div className="relative flex items-center gap-4">
              <span className="grid size-16 shrink-0 place-items-center rounded-full bg-brand-yellow font-display text-3xl uppercase text-cocoa ring-4 ring-cream/20">
                {name.trim()[0]}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="min-w-0 break-words font-display text-2xl uppercase leading-tight">{name}</p>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-yellow px-1 py-1 text-xs sm:px-2.5 sm:py-0.5 font-bold text-cocoa">
                    {changed ? 'Code needed' : <><CheckIcon className="size-3.5" /><span className="sr-only sm:not-sr-only">Verified</span></>}
                  </span>
                </div>
                <p className="tracking-wider text-cream/80">{phone}</p>
              </div>
              <button type="button" id="field-name" onClick={() => setChanging(true)} aria-label="Edit name and number" title="Edit name and number"
                className="grid size-10 shrink-0 place-items-center self-start rounded-full bg-cream/15 transition hover:bg-cream hover:text-brand-red active:scale-90 focus-visible:outline-2 focus-visible:outline-brand-yellow">
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5">
                  <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4" />
                </svg>
              </button>
            </div>
          </m.div>
        ) : (
          <m.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {nameField}
            {phoneField}
            {modeChoice}
            <div className="flex gap-4 text-sm font-bold text-brand-red">
              <button type="button" className="underline-offset-4 hover:underline"
                onClick={() => name.trim().length > 1 && setChanging(false)}>Done</button>
              <button type="button" className="underline-offset-4 hover:underline"
                onClick={() => { onCancel(); setChanging(false); }}>Cancel</button>
            </div>
          </m.div>
        )}
      </div>
    );
  }

  return (
    <>
      {nameField}
      {phoneField}
    </>
  );
}

import Collapse from '../../motion/Collapse';

export const inputStyles = (invalid) =>
  `w-full rounded-xl border-2 bg-white px-4 py-3 text-cocoa transition-colors duration-200 placeholder:text-cocoa/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${
    invalid ? 'border-brand-red' : 'border-cocoa/15 hover:border-cocoa/30'
  }`;

// Wraps a control with its label, hint and error. `children` receives the props to spread on the control.
// Error messages slide open and closed instead of appearing instantly.
export default function FormField({ name, label, error, hint, optional = false, className = '', children }) {
  const id = `field-${name}`;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-3 text-sm font-bold">
        <span>{label}</span>
        {optional && <span className="text-xs font-semibold text-cocoa/55">Optional</span>}
      </label>
      {children({
        id,
        name,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy,
        className: inputStyles(Boolean(error)),
      })}
      <Collapse show={Boolean(error)}>
        <p id={`${id}-error`} className="pt-1.5 text-sm font-semibold text-brand-red">
          {error}
        </p>
      </Collapse>
      {!error && hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-cocoa/60">
          {hint}
        </p>
      )}
    </div>
  );
}
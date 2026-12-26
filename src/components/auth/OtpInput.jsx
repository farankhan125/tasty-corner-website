import { useRef } from 'react';
import { inputStyles } from '../checkout/FormField';

const LENGTH = 6;

// One box per digit. Typing moves forward, Backspace moves back, and a pasted
// or auto-filled code spreads across the boxes.
export default function OtpInput({ value, onChange, invalid, disabled }) {
  const boxes = useRef([]);
  const digits = Array.from({ length: LENGTH }, (_, i) => value[i]?.trim() ?? '');

  const focus = (i) => boxes.current[Math.max(0, Math.min(i, LENGTH - 1))]?.focus();

  const fill = (start, text) => {
    const typed = text.replace(/\D/g, '');
    const from = typed.length >= LENGTH ? 0 : start;
    const next = [...digits];
    if (!typed) next[start] = '';
    [...typed.slice(0, LENGTH - from)].forEach((digit, i) => (next[from + i] = digit));
    onChange(next.map((digit) => digit || ' ').join('').trimEnd());
    if (typed) focus(from + typed.length);
  };

  const handleKeyDown = (event, i) => {
    if (event.key === 'Backspace' && !digits[i] && i > 0) {
      event.preventDefault();
      fill(i - 1, '');
      focus(i - 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focus(i - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focus(i + 1);
    }
  };

  return (
    <div role="group" aria-label="6-digit code" className="grid grid-cols-6 gap-2">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(node) => (boxes.current[i] = node)}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          autoFocus={i === 0}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={invalid}
          disabled={disabled}
          value={digit}
          onFocus={(event) => event.target.select()}
          onChange={(event) => {
            const text = event.target.value;
            // A box that already holds a digit gets "old + new": keep the new one.
            fill(i, digit && text.length === 2 ? text.replace(digit, '') : text);
          }}
          onPaste={(event) => {
            event.preventDefault();
            fill(i, event.clipboardData.getData('text'));
          }}
          onKeyDown={(event) => handleKeyDown(event, i)}
          className={`${inputStyles(invalid)} h-14 min-w-0 !px-0 text-center text-2xl font-bold`}
        />
      ))}
    </div>
  );
}

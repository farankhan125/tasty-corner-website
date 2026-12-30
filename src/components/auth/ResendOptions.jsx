import { isLandline } from '../../utils/customerFields';

const linkStyles =
  'font-bold text-brand-red underline underline-offset-4 disabled:text-cocoa/50 disabled:no-underline';

// Landlines can only be called. Mobiles can get another text, or a call instead.
export default function ResendOptions({ phone, wait, busy, onResend }) {
  if (wait > 0) return <span className="text-cocoa/50">Try again in {wait}s</span>;

  return (
    <span className="flex gap-4">
      {!isLandline(phone) && (
        <button type="button" className={linkStyles} disabled={busy} onClick={() => onResend('sms')}>
          Resend text
        </button>
      )}
      <button type="button" className={linkStyles} disabled={busy} onClick={() => onResend('voice')}>
        {isLandline(phone) ? 'Call me again' : 'Call me instead'}
      </button>
    </span>
  );
}

import { useEffect, useRef, useState } from 'react';
import { isLandline } from '../../utils/customerFields';
import OtpInput from '../auth/OtpInput';
import ResendOptions from '../auth/ResendOptions';

const linkStyles =
  'font-bold text-brand-red underline underline-offset-4 disabled:text-cocoa/50 disabled:no-underline';

// Pop-up over checkout. The order is placed as soon as the code is right.
export default function OtpDialog({ phone, onVerify, onResend, onClose }) {
  const dialog = useRef(null);
  const [byCall, setByCall] = useState(() => isLandline(phone));
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(60);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const changeCode = async (next) => {
    setCode(next);
    setError('');
    if (!/^\d{6}$/.test(next) || busy) return;
    setBusy(true);
    try {
      await onVerify(next);
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  };

  const resend = async (channel) => {
    setError('');
    setWait(60);
    try {
      await onResend(channel);
      setByCall(channel === 'voice' || isLandline(phone));
    } catch (problem) {
      setError(problem.message);
    }
  };

  return (
    <dialog ref={dialog} onCancel={onClose} aria-labelledby="otp-title"
      className="m-auto w-[min(24rem,calc(100%-2rem))] rounded-2xl bg-white p-6 text-cocoa backdrop:bg-black/60">
      <h2 id="otp-title" className="font-display text-2xl uppercase text-brand-red">Verify your number</h2>
      <p className="mb-4 mt-2">{byCall ? `We’re calling ${phone}. Enter the code you hear.` : `Enter the code we sent to ${phone}.`}{' '}
        Your order is placed once it’s correct.</p>
      <OtpInput value={code} onChange={changeCode} invalid={Boolean(error)} disabled={busy} />
      {error && <p role="alert" className="pt-2 text-sm font-semibold text-brand-red">{error}</p>}
      <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
        <button type="button" className={linkStyles} onClick={onClose} disabled={busy}>Cancel</button>
        <ResendOptions phone={phone} wait={wait} busy={busy} onResend={resend} />
      </div>
    </dialog>
  );
}

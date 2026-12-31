import { useEffect, useState } from 'react';
import AccountTabs from '../components/account/AccountTabs';
import OtpInput from '../components/auth/OtpInput';
import ResendOptions from '../components/auth/ResendOptions';
import FormField from '../components/checkout/FormField';
import Button from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import { isGuest, requestCode, setGuest, signOut, supabase, syncAccount, verifyCode } from '../services/authService';
import { useAccount } from '../hooks/useAccount';
import { useOrder } from '../hooks/useOrder';
import { formatPhone, isIrishNumber, isLandline } from '../utils/customerFields';

const RESEND_SECONDS = 60;
const linkStyles =
  'font-bold text-brand-red underline underline-offset-4 disabled:text-cocoa/50 disabled:no-underline';

export default function LoginPage() {
  const { forgetSaved } = useOrder();
  const firstName = useAccount()?.name?.split(' ')[0];
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [phone, setPhone] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const [byCall, setByCall] = useState(false);

  useEffect(() => {
    if (!supabase) return undefined;
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(isGuest() ? null : next);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const run = async (action) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  };

  const send = (channel) =>
    run(async () => {
      if (!isIrishNumber(phone)) throw new Error('Enter an Irish phone number, for example 0871234567.');
      const full = `+353${phone.slice(1)}`;
      await requestCode(full, channel);
      setByCall(channel === 'voice' || isLandline(full));
      setSentTo(full);
      setCode('');
      setWait(RESEND_SECONDS);
    });

  const verify = (token) =>
    run(async () => {
      setGuest(false);
      await verifyCode(sentTo, token);
      setSentTo('');
      setCode('');
      const blocked = await syncAccount(true);
      if (blocked) throw new Error(blocked);
    });

  const changeCode = (next) => {
    setCode(next);
    setError('');
    if (/^\d{6}$/.test(next) && !busy) verify(next);
  };

  const changeNumber = () => {
    setSentTo('');
    setCode('');
    setError('');
  };

  const submit = (event) => {
    event.preventDefault();
    if (busy) return;
    if (!sentTo) send();
    else if (/^\d{6}$/.test(code)) verify(code);
    else setError('Enter all 6 digits.');
  };

  const phoneLabel = session ? `+${session.user.phone?.replace(/^\+/, '')}` : '';
  const logout = () => run(async () => { await signOut(); forgetSaved(); });

  let content;
  if (loading) {
    content = <p role="status">Checking your login…</p>;
  } else {
    content = (
      <form onSubmit={submit} noValidate className="space-y-5">
        {!sentTo ? (
          <FormField name="login-phone" label="Phone number" error={error}>
            {(props) => (
              <input
                {...props}
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="0871234567"
                value={phone}
                onChange={(event) => {
                  setPhone(formatPhone(event.target.value));
                  setError('');
                }}
              />
            )}
          </FormField>
        ) : (
          <div>
            <p className="mb-3">
              {byCall ? `We’re calling ${sentTo}. Enter the code you hear.` : `Enter the code we sent to ${sentTo}.`}
            </p>
            <OtpInput value={code} onChange={changeCode} invalid={Boolean(error)} disabled={busy} />
            {error && (
              <p role="alert" className="pt-2 text-sm font-semibold text-brand-red">{error}</p>
            )}
          </div>
        )}

        <Button as="button" type="submit" variant="red" size="lg" className="w-full" disabled={busy}>
          {sentTo ? (busy ? 'Checking…' : 'Log in') : busy ? 'Sending…' : 'Send code'}
        </Button>

        {sentTo ? (
          <div className="flex flex-wrap justify-between gap-3 text-sm">
            <button type="button" className={linkStyles} onClick={changeNumber} disabled={busy}>
              Change number
            </button>
            <ResendOptions phone={sentTo} wait={wait} busy={busy} onResend={send} />
          </div>
        ) : (
          <p className="text-sm text-cocoa/70">
            Logging in saves an account for your number. See our{' '}
            <a href="#" className="underline">Privacy Policy</a>.
          </p>
        )}
      </form>
    );
  }

  return (
    <>
      <PageHeader
        title={session ? (firstName ? `Hi, ${firstName}` : 'Your account') : 'Log in'}
        text={session ? undefined : 'Use your phone number. No password needed.'}
      />
      <div className="bg-cream text-cocoa">
        <div className={`mx-auto px-4 pb-20 pt-8 ${session ? 'max-w-xl' : 'max-w-md'}`}>
          {session && !loading ? (
            <AccountTabs phone={phoneLabel} onLogout={logout} />
          ) : (
            <div className="rounded-2xl border border-cocoa/10 bg-white p-5 shadow-sm sm:p-6">{content}</div>
          )}
        </div>
      </div>
    </>
  );
}

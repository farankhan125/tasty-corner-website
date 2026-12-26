import { useEffect, useState } from 'react';
import OtpInput from '../components/auth/OtpInput';
import FormField from '../components/checkout/FormField';
import Button from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import { requestCode, signOut, supabase, verifyCode } from '../services/authService';
import { formatPhone } from '../utils/customerFields';

const MOBILE = /^08[35679]\d{7}$/;
const RESEND_SECONDS = 60;
const linkStyles =
  'font-bold text-brand-red underline underline-offset-4 disabled:text-cocoa/50 disabled:no-underline';

export default function LoginPage() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [phone, setPhone] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (!supabase) return undefined;
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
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

  const send = () =>
    run(async () => {
      if (!MOBILE.test(phone)) throw new Error('Enter an Irish mobile number, for example 0871234567.');
      const full = `+353${phone.slice(1)}`;
      await requestCode(full);
      setSentTo(full);
      setCode('');
      setWait(RESEND_SECONDS);
    });

  const verify = (token) =>
    run(async () => {
      await verifyCode(sentTo, token);
      setSentTo('');
      setCode('');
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

  let content;
  if (loading) {
    content = <p role="status">Checking your login…</p>;
  } else if (session) {
    content = (
      <>
        <h2 className="font-display text-2xl uppercase text-brand-red">You’re logged in</h2>
        <p className="mt-2">Your number is +{session.user.phone?.replace(/^\+/, '')}.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/menu" variant="red">See the menu</Button>
          <Button as="button" type="button" onClick={() => run(signOut)}>Log out</Button>
        </div>
      </>
    );
  } else {
    content = (
      <form onSubmit={submit} noValidate className="space-y-5">
        {!sentTo ? (
          <FormField name="login-phone" label="Mobile number" error={error}>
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
            <p className="mb-3">Enter the code we sent to {sentTo}.</p>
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
            <button type="button" className={linkStyles} onClick={send} disabled={busy || wait > 0}>
              {wait > 0 ? `Resend code in ${wait}s` : 'Resend code'}
            </button>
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
      <PageHeader title="Log in" text="Use your mobile number. No password needed." />
      <div className="bg-cream text-cocoa">
        <div className="mx-auto max-w-md px-5 pb-20 pt-10">
          <div className="rounded-2xl border border-cocoa/10 bg-white p-5 shadow-sm sm:p-6">{content}</div>
        </div>
      </div>
    </>
  );
}

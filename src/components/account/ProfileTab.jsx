import { useState } from 'react';
import { updateAccount } from '../../services/authService';
import { formatName } from '../../utils/customerFields';
import DeleteAccount from '../auth/DeleteAccount';
import FormField from '../checkout/FormField';
import Button from '../ui/Button';
import { LIMITS } from '../../data/limits';
import { card, heading } from './ui';

export default function ProfileTab({ account, phone, onLogout }) {
  const [name, setName] = useState(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const typed = name ?? account.name ?? '';

  const submit = async (event) => {
    event.preventDefault();
    if (typed.trim().length < 2) return setResult({ error: 'Enter your name.' });
    setBusy(true);
    try {
      await updateAccount('rename', { name: typed });
      setName(null);
      setResult({ ok: '✓ Name saved' });
    } catch (problem) {
      setResult({ error: problem.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <form onSubmit={submit} className={`${card} space-y-4`}>
        <h2 className={heading}>Your details</h2>
        <FormField name="account-name" label="Your name" error={result?.error}>
          {(props) => <input {...props} type="text" autoComplete="name" maxLength={LIMITS.name} value={typed}
            onChange={(event) => { setName(formatName(event.target.value)); setResult(null); }} />}
        </FormField>
        <p className="text-sm text-cocoa/70">Verified number: <strong>{phone}</strong></p>
        <div className="flex flex-wrap items-center gap-3">
          <Button as="button" type="submit" variant="red" disabled={busy || name === null}>{busy ? 'Saving…' : 'Save name'}</Button>
          <p role="status" className="text-sm font-bold text-green-700">{result?.ok}</p>
        </div>
      </form>
      <div className={`${card} space-y-4`}>
        <Button as="button" type="button" className="w-full" onClick={onLogout}>Log out</Button>
        <DeleteAccount />
      </div>
    </div>
  );
}

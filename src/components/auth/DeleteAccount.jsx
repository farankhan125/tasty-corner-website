import { useState } from 'react';
import Collapse from '../../motion/Collapse';
import { deleteAccount } from '../../services/authService';

const button =
  'flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold uppercase transition active:scale-95 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700';

const TrashIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5">
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
  </svg>
);

export default function DeleteAccount() {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const remove = async () => {
    setBusy(true);
    setError('');
    try {
      await deleteAccount();
      window.location.assign('/'); // a fresh page, with nothing left in memory
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  };

  return (
    <div className="border-t border-cocoa/10 pt-4">
      {!asking && (
        <button type="button" onClick={() => setAsking(true)}
          className={`${button} w-full border-2 border-red-200 bg-red-50 text-red-700 hover:border-red-700 hover:bg-red-700 hover:text-white`}>
          <TrashIcon /> Delete my account
        </button>
      )}
      <Collapse show={asking}>
        <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-5 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-red-700 text-white"><TrashIcon /></span>
          <p className="mt-3 font-display text-2xl uppercase text-red-700">Delete your account?</p>
          <p className="mt-1 text-sm">Your saved details and addresses will be removed, and you’ll lose access to your order history. The restaurant keeps its records of past orders. This can’t be undone.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button type="button" disabled={busy} onClick={() => setAsking(false)}
              className={`${button} border-2 border-cocoa/15 bg-white hover:border-cocoa/40`}>
              Keep account
            </button>
            <button type="button" disabled={busy} onClick={remove}
              className={`${button} bg-red-700 text-white hover:bg-red-800`}>
              {busy ? 'Deleting…' : 'Yes, delete'}
            </button>
          </div>
        </div>
      </Collapse>
      {error && <p role="alert" className="mt-2 font-semibold text-brand-red">{error}</p>}
    </div>
  );
}
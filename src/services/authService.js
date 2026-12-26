import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Stays null if the settings are missing, so the rest of the site still works.
export const supabase = url && key ? createClient(url, key) : null;

const SEND_FAILED = 'We couldn’t send a code. Please try again.';

export async function requestCode(phone) {
  if (!supabase) throw new Error('Login isn’t available right now.');

  const response = await fetch('/api/auth/request-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone }),
  }).catch(() => null);
  if (!response?.ok) {
    const data = await response?.json().catch(() => null);
    throw new Error(data?.message || SEND_FAILED);
  }

  const { error } = await supabase.auth.signInWithOtp({ phone });
  if (error) {
    throw new Error(error.status === 429 ? 'Please wait a minute before asking for another code.' : SEND_FAILED);
  }
}

export async function verifyCode(phone, token) {
  const { error } = await supabase.auth.verifyOtp({ phone, token, type: 'sms' });
  if (error) throw new Error('That code is wrong or has expired.');
}

// Only signs out this device.
export const signOut = () => supabase.auth.signOut({ scope: 'local' });

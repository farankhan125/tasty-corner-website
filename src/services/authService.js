import { createClient } from '@supabase/supabase-js';
import { loadPayment } from './paymentService';

const url = import.meta.env.SUPABASE_URL;
const key = import.meta.env.SUPABASE_PUBLISHABLE_KEY;

// Stays null if the settings are missing, so the rest of the site still works.
export const supabase = url && key ? createClient(url, key) : null;

const SEND_FAILED = 'We couldn’t send a code. Please try again.';

// Checks the number isn't blocked or over the hourly limit before any code is sent.
async function checkNumber(phone, channel) {
  if (!supabase) throw new Error('Login isn’t available right now.');

  const response = await fetch('/api/auth/request-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, channel }),
  }).catch(() => null);
  if (!response?.ok) {
    const data = await response?.json().catch(() => null);
    throw new Error(data?.message || SEND_FAILED);
  }
}

const sendError = (error) =>
  new Error(error.status === 429 ? 'Please wait a minute before asking for another code.' : SEND_FAILED);

export async function requestCode(phone, channel) {
  await checkNumber(phone, channel);
  const { error } = await supabase.auth.signInWithOtp({ phone });
  if (error) throw sendError(error);
}

// A number used for one order only: verified without touching the logged-in session.
let contactClient;
const contact = () =>
  (contactClient ??= createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storageKey: 'tasty-corner-contact' },
  }));

// Moving this restaurant's account to a new number, verified without leaving the old login yet.
export async function verifyMoveCode(phone, token) {
  const { data, error } = await contact().auth.verifyOtp({ phone, token, type: 'sms' });
  if (error) throw new Error('That code is wrong or has expired.');
  await accountRequest('move', { newToken: data.session.access_token });
  await supabase.auth.setSession(data.session);
  await syncAccount();
}

export async function requestContactCode(phone, channel) {
  await checkNumber(phone, channel);
  const { error } = await contact().auth.signInWithOtp({ phone });
  if (error) throw sendError(error);
}

export async function verifyContactCode(phone, token) {
  const { data, error } = await contact().auth.verifyOtp({ phone, token, type: 'sms' });
  if (error) throw new Error('That code is wrong or has expired.');
  return data.session.access_token;
}

export async function verifyCode(phone, token) {
  const { error } = await supabase.auth.verifyOtp({ phone, token, type: 'sms' });
  if (error) throw new Error('That code is wrong or has expired.');
}

// Marks a login made only to place one order, so it isn't kept or saved.
const GUEST_KEY = 'tasty-corner-guest';
export const isGuest = () => localStorage.getItem(GUEST_KEY) === '1';
export const setGuest = (on) =>
  on ? localStorage.setItem(GUEST_KEY, '1') : localStorage.removeItem(GUEST_KEY);

// The login token, only if it belongs to this number.
export async function tokenFor(phone) {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.phone === phone.slice(1) ? data.session.access_token : null;
}

// The logged-in customer's name and saved addresses, shared with whoever is listening.
let account = null;
const listeners = new Set();
const setAccount = (next) => {
  account = next;
  listeners.forEach((listener) => listener());
};
export const getAccount = () => account;
export const subscribeAccount = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Only signs out this device.
export const signOut = () => {
  setAccount(null);
  return supabase.auth.signOut({ scope: 'local' });
};

// Changes the name or a saved address. Throws with a message for the customer.
export async function updateAccount(action, data) {
  setAccount(await accountRequest(action, data));
}

// Deletes the account here, then removes what this device remembers about the customer.
export async function deleteAccount() {
  await accountRequest('delete_account');
  Object.keys(localStorage)
    .filter((key) => key.startsWith('tasty-corner-') && !key.includes('cart'))
    .forEach((key) => localStorage.removeItem(key));
  await signOut();
}

export const getOrders = async () => (await accountRequest('orders')).orders;

async function accountRequest(action, data) {
  const { data: auth } = await supabase.auth.getSession();
  const response = await fetch('/api/account', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${auth.session?.access_token}`,
    },
    body: JSON.stringify({ action, data }),
  }).catch(() => null);
  const body = await response?.json().catch(() => null);
  if (!response?.ok) throw new Error(body?.message || 'Something went wrong. Please try again.');
  return body;
}

// Saves the account, and signs out a blocked number. Returns the blocked message, if any.
// Other failures keep the customer logged in; it runs again on the next visit.
// `create` is true only right after a fresh login.
export async function syncAccount(create = false) {
  if (!supabase) return '';
  const { data } = await supabase.auth.getSession();
  if (!data.session) return '';
  if (isGuest()) {
    // A guest stays signed in until their card payment finishes.
    if (loadPayment()) return '';
    await signOut();
    setGuest(false);
    return '';
  }
  // A login Supabase no longer accepts (e.g. deleted on another device) is dropped.
  const { error } = await supabase.auth.getUser();
  if (error?.status === 401 || error?.status === 403) {
    await signOut();
    return '';
  }

  const response = await fetch('/api/auth/session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${data.session.access_token}`,
    },
    body: JSON.stringify({ create }),
  }).catch(() => null);
  if (response?.ok) {
    const body = await response.json().catch(() => null);
    // No account at this restaurant any more.
    if (body?.status === 'none') await signOut();
    else setAccount(body);
  }
  if (response?.status !== 403) return '';

  const body = await response.json().catch(() => null);
  await signOut();
  return body?.message || 'Your number is blocked.';
}

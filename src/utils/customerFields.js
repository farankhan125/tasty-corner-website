// Formatting and checks for the checkout's name, phone and kitchen notes fields.

// Letters (including fadas), spaces, apostrophes and hyphens. Each part starts with a capital;
// the other letters are left as typed, so "McDonald" stays correct.
export const formatName = (value) =>
  value
    .replace(/[^\p{L}\p{M}'’ -]/gu, '')
    .replace(/^ +/, '')
    .replace(/ {2,}/g, ' ')
    .slice(0, 50)
    .replace(/(^|[ -])(\p{Ll})/gu, (_, before, letter) => before + letter.toUpperCase())
    .replace(/(^|[ -])([OD]['’])(\p{Ll})/gu, (_, before, prefix, letter) => before + prefix + letter.toUpperCase());

// Digits only. A pasted or autofilled +353 number becomes the local 0 form.
export const formatPhone = (value) => {
  const local = value.trim().replace(/^(\+|00)\s*353[\s()]*0?/, '0');
  return local.replace(/\D/g, '').slice(0, 10);
};

// A capital at the start, on a new line, and after . ! or ?
export const formatNotes = (value) =>
  value.replace(/(^\s*|[.!?]\s+|\n\s*)(\p{Ll})/gu, (_, before, letter) => before + letter.toUpperCase());

// Formats the input in place and keeps the cursor where the customer was typing.
export function applyFormat(input, format) {
  const raw = input.value;
  const next = format(raw);
  if (next === raw) return;
  const cursor = Math.max(0, input.selectionStart - (raw.length - next.length));
  input.value = next;
  input.setSelectionRange(cursor, cursor);
}

const MOBILE = /^08[35679]\d{7}$/;
// Mobiles get the code by text, landlines by a voice call.
export const isIrishNumber = (phone) => MOBILE.test(phone) || LANDLINE.test(phone);
export const isLandline = (phone) => !phone.startsWith('08') && !phone.startsWith('+3538');
const LANDLINE = /^0[1245679]\d{7,8}$/;

// Only returns the fields that are wrong.
export function customerErrors({ name, phone }) {
  const errors = {};
  if ((name.match(/\p{L}/gu) ?? []).length < 2) errors.name = 'Enter your name.';
  if (!MOBILE.test(phone) && !LANDLINE.test(phone)) {
    errors.phone = 'Enter an Irish phone number, for example 0871234567.';
  }
  return errors;
}
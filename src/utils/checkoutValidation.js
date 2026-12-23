export const digitsOnly = (value) => value.replace(/\D/g, "");

// How many digits a card number can have, and how they are grouped, depends on the card type.
function cardShape(digits) {
  if (/^3[47]/.test(digits)) return { max: 15, groups: [4, 6, 5] }; // American Express
  if (/^3(0[0-5]|[689])/.test(digits)) return { max: 14, groups: [4, 6, 4] }; // Diners Club
  if (/^(60|62|50|5[6-9]|6[3-9])/.test(digits)) return { max: 19, groups: [4] }; // Discover, UnionPay, Maestro
  return { max: 16, groups: [4] }; // Visa, Mastercard and most others
}

// Keeps only digits, stops at the card's real length, and adds the spaces.
export const formatCardNumber = (value) => {
  const { max, groups } = cardShape(digitsOnly(value));
  const digits = digitsOnly(value).slice(0, max);
  const parts = [];
  let start = 0;
  for (let i = 0; start < digits.length; i += 1) {
    const size = groups[Math.min(i, groups.length - 1)];
    parts.push(digits.slice(start, start + size));
    start += size;
  }
  return parts.join(" ");
};

export const formatExpiry = (value) => {
  const digits = digitsOnly(value).slice(0, 4);
  return digits.length > 2
    ? `${digits.slice(0, 2)}/${digits.slice(2)}`
    : digits;
};

export const EIRCODE_PATTERN =
  /^(D6W|[ACDEFHKNPRTVWXY][0-9]{2})\s?[0-9ACDEFHKNPRTVWXY]{4}$/i;

export const formatEircode = (value) => {
  const clean = value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 7);
  return clean.length > 3 ? `${clean.slice(0, 3)} ${clean.slice(3)}` : clean;
};

export const formatCvc = (value) => digitsOnly(value).slice(0, 4);

// Standard card-number checksum, so typos are caught before submitting.
function passesLuhn(number) {
  let sum = 0;
  let double = false;
  for (let i = number.length - 1; i >= 0; i -= 1) {
    let digit = Number(number[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

function isExpiryValid(value, now) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]);
  if (month < 1 || month > 12) return false;
  const firstOfNextMonth = new Date(2000 + Number(match[2]), month, 1);
  return firstOfNextMonth > now; // valid through the end of the printed month
}

// Fields in the order they appear on the page (used to focus the first error).
export const FIELD_ORDER = [
  "name",
  "phone",
  "address",
  "eircode",
  "cardName",
  "cardNumber",
  "cardExpiry",
  "cardCvc",
];

export function validateCheckout(values, now = new Date()) {
  const errors = {};

  if (values.name.trim().length < 2) errors.name = "Enter your full name.";

  const phoneDigits = digitsOnly(values.phone);
  if (phoneDigits.length < 9 || phoneDigits.length > 13) {
    errors.phone = "Enter a valid phone number, for example 087 123 4567.";
  }

  if (values.type === "delivery") {
    if (values.addressMode === "eircode") {
      if (!EIRCODE_PATTERN.test(values.eircode.trim()))
        errors.eircode = "Enter a valid Eircode, for example E91 F7Y0.";
    } else if (values.address.trim().length < 8) {
      errors.address = "Enter your house number and street.";
    }
  }

  if (values.payment === "card") {
    if (values.cardName.trim().length < 2)
      errors.cardName = "Enter the name on the card.";

    const number = digitsOnly(values.cardNumber);
    if (number.length < 13 || number.length > 19 || !passesLuhn(number)) {
      errors.cardNumber = "Enter a valid card number.";
    }

    if (!isExpiryValid(values.cardExpiry, now))
      errors.cardExpiry = "Enter a valid expiry, like 08/28.";

    if (!/^\d{3,4}$/.test(values.cardCvc))
      errors.cardCvc = "Enter the 3 or 4 digit code.";
  }

  return errors;
}

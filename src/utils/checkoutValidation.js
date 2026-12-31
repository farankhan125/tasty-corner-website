export const digitsOnly = (value) => value.replace(/\D/g, "");

export const EIRCODE_PATTERN =
  /^(D6W|[ACDEFHKNPRTVWXY][0-9]{2})\s?[0-9ACDEFHKNPRTVWXY]{4}$/i;

export const formatEircode = (value) => {
  const clean = value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 7);
  return clean.length > 3 ? `${clean.slice(0, 3)} ${clean.slice(3)}` : clean;
};

// Fields in the order they appear on the page (used to focus the first error).
export const FIELD_ORDER = [
  "name",
  "phone",
  "address",
  "eircode",
];

export function validateCheckout(values) {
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

  return errors;
}

import { useCallback, useMemo, useState } from "react";
import { FIELD_ORDER, validateCheckout } from "../utils/checkoutValidation";
import { customerErrors } from "../utils/customerFields";

const INITIAL_VALUES = {
  name: "",
  phone: "",
  notes: "",
  payment: "cash",
  cardName: "",
  cardNumber: "",
  cardExpiry: "",
  cardCvc: "",
};

// `type` is the shared order type. It is only read here (for the payment wording).
// The delivery address is confirmed in the order pop-up, so it isn't validated here.
export function useCheckoutForm(type) {
  const [fields, setFields] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const values = { ...fields, type: type ?? "" };
  const errors = useMemo(
    () => ({ ...validateCheckout({ ...fields, type: "" }), ...customerErrors(fields) }),
    [fields],
  );

  const setField = useCallback(
    (name, value) => setFields((current) => ({ ...current, [name]: value })),
    [],
  );
  const touch = useCallback(
    (name) =>
      setTouched((current) =>
        current[name] ? current : { ...current, [name]: true },
      ),
    [],
  );

  // Errors only show once a field has been left or the form was submitted.
  const error = (name) => (touched[name] ? errors[name] : undefined);

  // Props for a text input / textarea / select, with an optional formatter (e.g. card number spacing).
  const bind = (name, format = (value) => value) => ({
    value: values[name],
    onChange: (event) => setField(name, format(event.target.value)),
    onBlur: () => touch(name),
  });

  // Marks every invalid field as touched and returns the first one (or null when all is valid).
  const validateAll = () => {
    const invalid = Object.keys(errors);
    if (invalid.length === 0) return null;
    setTouched((current) => ({
      ...current,
      ...Object.fromEntries(invalid.map((name) => [name, true])),
    }));
    return FIELD_ORDER.find((name) => errors[name]) ?? invalid[0];
  };

  return { values, setField, bind, error, validateAll };
}
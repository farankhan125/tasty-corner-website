import { useCallback, useMemo, useState } from "react";
import { FIELD_ORDER, validateCheckout } from "../utils/checkoutValidation";

const INITIAL_VALUES = {
  type: "delivery",
  name: "",
  phone: "",
  addressMode: "address",
  address: "",
  eircode: "",
  address: "",
  landmark: "",
  notes: "",
  payment: "cash",
  cardName: "",
  cardNumber: "",
  cardExpiry: "",
  cardCvc: "",
};

export function useCheckoutForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const errors = useMemo(() => validateCheckout(values), [values]);

  const setField = useCallback(
    (name, value) => setValues((current) => ({ ...current, [name]: value })),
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

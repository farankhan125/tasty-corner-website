import { useCallback, useMemo, useRef, useState } from 'react';
import OrderModal from '../components/sections/OrderModal';
import { OrderContext } from './orderContext';

const TYPE_KEY = 'tasty-corner-order-type-v1';
const CONFIRMED_KEY = 'tasty-corner-confirmed-delivery-v2';
const DRAFT_KEY = 'tasty-corner-delivery-details-v1'; // read by DeliveryDetails

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable. The choice still works for this visit.
  }
};
const parse = (value) => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

// { label, landmark, details }, or null. Also reads the address saved by the earlier version.
function loadConfirmed() {
  const saved = parse(read(CONFIRMED_KEY));
  if (typeof saved?.label === 'string' && saved.label && saved.details) return saved;
  const label = read('tasty-corner-confirmed-address-v1');
  if (!label) return null;
  return {
    label,
    landmark: read('tasty-corner-confirmed-landmark-v1') ?? '',
    details: parse(read(DRAFT_KEY)) ?? {},
  };
}

function loadOrder() {
  const confirmed = loadConfirmed();
  const saved = read(TYPE_KEY);
  // Delivery is only valid with a confirmed address. No saved choice stays null.
  let type = saved === 'collection' || (saved === 'delivery' && confirmed) ? saved : null;
  if (saved === null && read('tasty-corner-confirmed-address-v1')) type = 'delivery';
  return { type, confirmed };
}

export default function OrderProvider({ children }) {
  const [order, setOrder] = useState(loadOrder);
  const [step, setStep] = useState(null); // modal: null (closed), 'choose' or 'details'
  const pending = useRef(null); // what to do once an order type is chosen
  const succeeded = useRef(false);

  const setType = useCallback((type) => {
    write(TYPE_KEY, type);
    setOrder((current) => ({ ...current, type }));
  }, []);

  const confirmDelivery = useCallback(
    (confirmed) => {
      write(CONFIRMED_KEY, JSON.stringify(confirmed));
      if (!confirmed.savedId) write(DRAFT_KEY, JSON.stringify(confirmed.details));
      setOrder((current) => ({ ...current, confirmed }));
      setType('delivery');
    },
    [setType],
  );

  // Removes a saved address from this device, used when logging out.
  const forgetSaved = useCallback(() => {
    if (!order.confirmed?.savedId) return;
    write(CONFIRMED_KEY, null);
    write(TYPE_KEY, null);
    setOrder({ type: null, confirmed: null });
  }, [order.confirmed]);

  const openOrderModal = useCallback((initialStep, onDone) => {
    pending.current = onDone ?? null;
    succeeded.current = false;
    setStep(initialStep);
  }, []);

  // Runs the action now if a type is chosen; otherwise asks first.
  const requireOrderType = useCallback(
    (action) => (order.type ? action() : openOrderModal('choose', action)),
    [order.type, openOrderModal],
  );

  // Runs after the dialog has closed, so a second pop-up never stacks on it.
  const handleClose = () => {
    const action = succeeded.current ? pending.current : null;
    pending.current = null;
    setStep(null);
    action?.();
  };

  const value = useMemo(
    () => ({ ...order, setType, confirmDelivery, forgetSaved, openOrderModal, requireOrderType }),
    [order, setType, confirmDelivery, forgetSaved, openOrderModal, requireOrderType],
  );

  return (
    <OrderContext.Provider value={value}>
      {children}
      {step && (
        <OrderModal
          initialStep={step}
          onChooseCollection={() => {
            setType('collection');
            succeeded.current = true;
          }}
          onConfirmDelivery={(confirmed) => {
            confirmDelivery(confirmed);
            succeeded.current = true;
          }}
          onClose={handleClose}
        />
      )}
    </OrderContext.Provider>
  );
}
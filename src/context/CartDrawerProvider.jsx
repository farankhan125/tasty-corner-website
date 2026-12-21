import { useCallback, useMemo, useState } from 'react';
import CartDrawer from '../components/cart/CartDrawer';
import { CartDrawerContext } from './cartDrawerContext';

export default function CartDrawerProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const value = useMemo(() => ({ open, close }), [open, close]);

  return (
    <CartDrawerContext.Provider value={value}>
      {children}
      {isOpen && <CartDrawer onClose={close} />}
    </CartDrawerContext.Provider>
  );
}
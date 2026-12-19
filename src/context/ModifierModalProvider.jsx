import { useCallback, useMemo, useState } from 'react';
import ModifierModal from '../components/menu/ModifierModal';
import { ModifierModalContext } from './modifierModalContext';

// One modal for the whole app. Any "+" button calls open(item, onAdded).
export default function ModifierModalProvider({ children }) {
  const [request, setRequest] = useState(null);

  const open = useCallback((item, onAdded) => setRequest({ item, onAdded }), []);
  const close = useCallback(() => setRequest(null), []);
  const value = useMemo(() => ({ open }), [open]);

  return (
    <ModifierModalContext.Provider value={value}>
      {children}
      {request && (
        <ModifierModal key={request.item.id} item={request.item} onAdded={request.onAdded} onClose={close} />
      )}
    </ModifierModalContext.Provider>
  );
}
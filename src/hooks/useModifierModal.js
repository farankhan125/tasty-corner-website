import { useContext } from 'react';
import { ModifierModalContext } from '../context/modifierModalContext';

export function useModifierModal() {
  const context = useContext(ModifierModalContext);
  if (!context) throw new Error('useModifierModal must be used inside <ModifierModalProvider>');
  return context;
}
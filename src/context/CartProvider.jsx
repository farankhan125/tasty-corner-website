import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { menuItems } from '../data/menu';
import { modifiersTotal } from '../utils/modifiers';
import { CartContext } from './cartContext';

const STORAGE_KEY = 'tasty-corner-cart-v2'; // v2: prices are in euro cents

// Restores the saved cart, ignoring anything that looks corrupted.
// An offer saved before its choices changed can no longer be ordered.
function stillMatches(line) {
  const item = menuItems.find((candidate) => candidate.id === line.id);
  if (item.categoryId !== 'promotional-offers') return true;
  return line.modifiers.every((m) => item.modifierGroups.some((group) => group.id === m.groupId));
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (line) =>
        line &&
        typeof line.lineId === 'string' &&
        typeof line.name === 'string' &&
        Number.isFinite(line.price) &&
        Number.isInteger(line.quantity) &&
        line.quantity > 0 &&
        menuItems.some((item) => item.id === line.id) && // e.g. an offer that has ended
        Array.isArray(line.modifiers) &&
        stillMatches(line) &&
        Array.isArray(line.modifiers),
    );
  } catch {
    return [];
  }
}

// Same item with the same choices merges into one line; different choices make a new line.
const makeLineId = (id, modifiers) =>
  modifiers.length
    ? `${id}|${modifiers
        .map((m) => `${m.groupId}:${m.optionId}x${m.quantity}`)
        .sort()
        .join('|')}`
    : id;

function cartReducer(lines, action) {
  switch (action.type) {
    case 'ADD': {
      const { line } = action;
      const existing = lines.find((l) => l.lineId === line.lineId);
      if (existing) {
        return lines.map((l) => (l.lineId === line.lineId ? { ...l, quantity: l.quantity + 1 } : l));
      }
      return [...lines, { ...line, quantity: 1 }];
    }
    case 'INCREASE':
      return lines.map((l) => (l.lineId === action.lineId ? { ...l, quantity: l.quantity + 1 } : l));
    case 'DECREASE':
      return lines
        .map((l) => (l.lineId === action.lineId ? { ...l, quantity: l.quantity - 1 } : l))
        .filter((l) => l.quantity > 0);
    case 'REMOVE':
      return lines.filter((l) => l.lineId !== action.lineId);
    case 'CLEAR':
      return [];
    default:
      return lines;
  }
}

export default function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, loadCart);

  // Keep the cart across refreshes.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be unavailable (private mode, full disk). The cart still works for this visit.
    }
  }, [items]);

  // `price` on a line is the unit price including paid extras.
  const addItem = useCallback((item, modifiers = []) => {
    dispatch({
      type: 'ADD',
      line: {
        lineId: makeLineId(item.id, modifiers),
        id: item.id,
        name: item.name,
        price: item.price + modifiersTotal(modifiers),
        modifiers,
      },
    });
  }, []);
  const increaseItem = useCallback((lineId) => dispatch({ type: 'INCREASE', lineId }), []);
  const decreaseItem = useCallback((lineId) => dispatch({ type: 'DECREASE', lineId }), []);
  const removeItem = useCallback((lineId) => dispatch({ type: 'REMOVE', lineId }), []);
  const clearCart = useCallback(() => dispatch({ type: 'CLEAR' }), []);

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: items.reduce((sum, line) => sum + line.price * line.quantity, 0),
      addItem,
      increaseItem,
      decreaseItem,
      removeItem,
      clearCart,
    }),
    [items, addItem, increaseItem, decreaseItem, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
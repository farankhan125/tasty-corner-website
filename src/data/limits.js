// Order size limits, shared by the browser and the server.
export const LIMITS = { lines: 20, items: 50, name: 40, notes: 300, address: 150, landmark: 150 };

const CALL = 'For a larger order, please call us on 052 611 4006.';

// A message if the cart is too big to order online, otherwise ''.
export function cartLimitError(items) {
  const count = items.reduce((sum, line) => sum + (Number(line.quantity) || 0), 0);
  if (items.length > LIMITS.lines) {
    return `You can order up to ${LIMITS.lines} different items online, and your cart has ${items.length}. ${CALL}`;
  }
  if (count > LIMITS.items) {
    return `You can order up to ${LIMITS.items} items online, and your cart has ${count}. ${CALL}`;
  }
  return '';
}

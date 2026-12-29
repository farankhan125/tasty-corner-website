import { useEffect, useState } from 'react';
import { useCart } from '../../hooks/useCart';
import { useCartDrawer } from '../../hooks/useCartDrawer';
import { useOrder } from '../../hooks/useOrder';
import { getOrders } from '../../services/authService';
import { rebuildLine } from '../../utils/reorder';
import Button from '../ui/Button';
import { card, link, Skeleton } from '../account/ui';
import Collapse from '../../motion/Collapse';
import { RevealGroup, RevealItem } from '../../motion/Reveal';

const date = new Intl.DateTimeFormat('en-IE', { dateStyle: 'medium', timeZone: 'Europe/Dublin' });

export default function OrdersTab() {
  const { itemCount, addItem, clearCart } = useCart();
  const { open: openCart } = useCartDrawer();
  const { requireOrderType } = useOrder();
  const [orders, setOrders] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [asking, setAsking] = useState(null); // order waiting for "replace cart?"
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let current = true;
    getOrders()
      .then((list) => current && setOrders(list))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [attempt]);

  const replaceCart = (order) => {
    setAsking(null);
    const lines = order.items.map(rebuildLine);
    const skipped = order.items.filter((_, i) => !lines[i]).map((item) => item.name);
    setNotice(skipped.length ? `No longer available: ${skipped.join(', ')}.` : '');
    const found = lines.filter(Boolean);
    if (!found.length) return; // keep the current cart if nothing can be added
    requireOrderType(() => {
      clearCart();
      found.forEach(({ item, modifiers, quantity }) => {
        for (let i = 0; i < quantity; i += 1) addItem(item, modifiers);
      });
      openCart();
    });
  };

  const reorder = (order) => (itemCount ? setAsking(order.ref) : replaceCart(order));

  return (
    <div className="space-y-3">
      {notice && <p role="alert" className="text-sm font-semibold text-brand-red">{notice}</p>}
      {failed ? (
        <div className={`${card} text-sm`}>
          We couldn’t load your orders.{' '}
          <button type="button" className={link} onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Try again</button>
        </div>
      ) : !orders ? (
        <Skeleton />
      ) : !orders.length ? (
        <div className={`${card} py-10 text-center`}>
          <p className="mb-4 font-bold">No orders yet. Hungry?</p>
          <Button href="/menu" variant="red">See the menu</Button>
        </div>
      ) : (
        <RevealGroup className="space-y-3">
          {orders.map((order) => (
            <RevealItem key={order.ref} y={16} className={`${card} text-sm`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{date.format(new Date(order.createdAt))}</p>
                  <span className="mt-1 inline-block rounded-full bg-brand-yellow/40 px-2.5 py-0.5 text-xs font-bold capitalize">{order.type}</span>
                </div>
                <p className="font-display text-2xl text-brand-red">€{Number(order.total).toFixed(2)}</p>
              </div>
              <ul className="my-3 space-y-1 border-y border-dashed border-cocoa/15 py-3">
                {order.items.map((item, i) => (
                  <li key={i} className="break-words">
                    <strong>{item.qty}×</strong> {item.name}
                    {item.options?.length > 0 && <span className="block pl-5 text-cocoa/60">{item.options.join(', ')}</span>}
                  </li>
                ))}
              </ul>
              <Collapse show={asking === order.ref}>
                <p className="font-semibold">This will replace the {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart. Continue?</p>
                <div className="mt-2 flex gap-4">
                  <button type="button" className={link} onClick={() => replaceCart(order)}>Yes, replace</button>
                  <button type="button" className={link} onClick={() => setAsking(null)}>Cancel</button>
                </div>
              </Collapse>
              {asking !== order.ref && (
                <Button as="button" type="button" variant="red" className="w-full" onClick={() => reorder(order)}>Reorder</Button>
              )}
            </RevealItem>
          ))}
        </RevealGroup>
      )}
    </div>
  );
}

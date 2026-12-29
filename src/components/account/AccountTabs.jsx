import { AnimatePresence, m } from 'motion/react';
import { useRef, useState } from 'react';
import MaxMotion from '../../motion/MaxMotion';
import { EASE_OUT, SPRING_SOFT } from '../../motion/tokens';
import { useAccount } from '../../hooks/useAccount';
import { syncAccount } from '../../services/authService';
import AddressesTab from './AddressesTab';
import OrdersTab from './OrdersTab';
import ProfileTab from './ProfileTab';
import { card, link, Skeleton } from './ui';

const TABS = [['profile', 'Profile', ProfileTab], ['addresses', 'Addresses', AddressesTab], ['orders', 'Orders', OrdersTab]];

export default function AccountTabs({ phone, onLogout }) {
  const account = useAccount();
  const [active, setActive] = useState('profile');
  const buttons = useRef({});
  const Panel = TABS.find(([id]) => id === active)[2];

  const onKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = TABS[(TABS.findIndex(([id]) => id === active) + step + TABS.length) % TABS.length][0];
    setActive(next);
    buttons.current[next].focus();
  };

  return (
    <MaxMotion>
      <div role="tablist" aria-label="Your account" onKeyDown={onKeyDown}
        className="grid grid-cols-3 gap-1 rounded-full border border-cocoa/10 bg-white p-1.5 shadow-md">
        {TABS.map(([id, name]) => (
          <button key={id} ref={(node) => (buttons.current[id] = node)} type="button" role="tab"
            id={`tab-${id}`} aria-selected={active === id} aria-controls="account-panel"
            tabIndex={active === id ? 0 : -1} onClick={() => setActive(id)}
            className={`relative rounded-full py-2.5 text-sm font-bold uppercase transition-colors ${active === id ? 'text-cream' : 'text-cocoa hover:text-brand-red'}`}>
            {active === id && <m.span layoutId="account-tab" transition={SPRING_SOFT} className="absolute inset-0 rounded-full bg-brand-red" />}
            <span className="relative">{name}</span>
          </button>
        ))}
      </div>

      <div role="tabpanel" id="account-panel" aria-labelledby={`tab-${active}`} className="mt-5">
        {!account?.addresses ? (
          <div className="space-y-3">
            <Skeleton />
            <div className={`${card} flex justify-between text-sm`}>
              <button type="button" className={link} onClick={syncAccount}>Try again</button>
              <button type="button" className={link} onClick={onLogout}>Log out</button>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <m.div key={active} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: EASE_OUT }}>
              <Panel account={account} phone={phone} onLogout={onLogout} />
            </m.div>
          </AnimatePresence>
        )}
      </div>
    </MaxMotion>
  );
}
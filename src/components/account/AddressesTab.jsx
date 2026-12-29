import { useState } from 'react';
import { useOrder } from '../../hooks/useOrder';
import Collapse from '../../motion/Collapse';
import { RevealGroup, RevealItem } from '../../motion/Reveal';
import { updateAccount } from '../../services/authService';
import DeliveryDetails from '../sections/DeliveryDetails';
import { SLOT_ICONS } from './slotIcons';
import { card, link } from './ui';

const SLOTS = Object.entries(SLOT_ICONS);

export default function AddressesTab({ account }) {
  const { confirmed, forgetSaved } = useOrder();
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const save = async (action, data, id) => {
    setBusy(true);
    setMessage('');
    try {
      await updateAccount(action, data);
      // A chosen address that changed must be picked again.
      if (id && confirmed?.savedId === id) forgetSaved();
      setEditing(null);
      setRemoving(null);
    } catch (problem) {
      setMessage(problem.message);
    } finally {
      setBusy(false);
    }
  };

  const confirm = (slot, id) => ({ label, landmark, details }) =>
    save('save_address', {
      slot,
      landmark,
      address: details.mode === 'eircode'
        ? { mode: 'eircode', eircode: details.eircode, fullAddress: label }
        : { mode: 'address', placeId: details.pick?.placeId, street: label },
    }, id);

  return (
    <RevealGroup className="space-y-3">
      {message && <p role="alert" className="text-sm font-semibold text-brand-red">{message}</p>}
      {SLOTS.map(([slot, Icon]) => {
        const address = account.addresses.find((a) => a.slot === slot);
        return (
          <RevealItem key={slot} y={16} className={card}>
            <div className="flex gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-yellow text-cocoa"><Icon className="size-5" /></span>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold capitalize">{slot}</h3>
                <p className="break-words text-sm text-cocoa/70">
                  {address?.address ?? (slot === 'other' ? 'Filled in from your next order to another address.' : 'No address saved yet.')}
                </p>
                {address?.landmark && <p className="text-sm text-cocoa/70">{address.landmark}</p>}
                <div className="mt-2 flex flex-wrap gap-4 text-sm">
                  {(address || slot !== 'other') && (
                    <button type="button" className={link} disabled={busy} aria-expanded={editing === slot}
                      onClick={() => { setRemoving(null); setEditing(editing === slot ? null : slot); }}>
                      {editing === slot ? 'Cancel' : address ? 'Edit' : 'Add address'}
                    </button>
                  )}
                  {address && removing !== slot && (
                    <button type="button" className={link} disabled={busy} onClick={() => { setEditing(null); setRemoving(slot); }}>Remove</button>
                  )}
                </div>
                <Collapse show={Boolean(address) && removing === slot}>
                  <div className="mt-2 flex flex-wrap gap-4 text-sm">
                    <span className="font-semibold">Remove this address?</span>
                    <button type="button" className={link} disabled={busy} onClick={() => save('delete_address', { id: address?.id }, address?.id)}>Yes, remove</button>
                    <button type="button" className={link} onClick={() => setRemoving(null)}>Keep it</button>
                  </div>
                </Collapse>
              </div>
            </div>
            <Collapse show={editing === slot}>
              <div className="mt-4"><DeliveryDetails blank onConfirm={confirm(slot, address?.id)} /></div>
            </Collapse>
          </RevealItem>
        );
      })}
    </RevealGroup>
  );
}

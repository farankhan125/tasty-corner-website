import { useState } from 'react';
import Collapse from '../../motion/Collapse';
import { PinIcon, SpinnerIcon } from '../ui/icons';

const MAX_ERROR_METRES = 200;
const TYPE_IT = 'Please type your address or Eircode instead.';

const getPosition = () =>
  new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });
  });

// "Use my current location": shows a few nearby addresses for the customer to choose from.
export default function CurrentLocation({ onSelect }) {
  const [busy, setBusy] = useState(false);
  const [places, setPlaces] = useState([]);
  const [message, setMessage] = useState('');

  const find = async () => {
    setBusy(true);
    setMessage('');
    setPlaces([]);
    try {
      const { coords } = await getPosition();
      if (coords.accuracy > MAX_ERROR_METRES) {
        setMessage(`We couldn’t pin down your location closely enough. ${TYPE_IT}`);
        return;
      }
      const response = await fetch('/api/places/nearby', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude: coords.latitude, longitude: coords.longitude }),
      });
      if (!response.ok) throw new Error('lookup');
      const data = await response.json();
      if (data.outsideArea) {
        setMessage(`You appear to be outside our delivery area. ${TYPE_IT}`);
        return;
      }
      if (data.places.length) setPlaces(data.places);
      else setMessage(`We found no address near you. ${TYPE_IT}`);
    } catch (problem) {
      // code 1 is "permission denied"
      setMessage(
        problem.code === 1
          ? `Location access is off. ${TYPE_IT}`
          : `We couldn’t get your location. ${TYPE_IT}`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mb-3">
      <button type="button" onClick={find} disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-brand-red px-4 py-2.5 text-sm font-bold text-brand-red transition hover:bg-brand-red hover:text-cream active:scale-95 disabled:opacity-60">
        {busy ? <SpinnerIcon className="size-4 animate-spin" /> : <PinIcon className="size-4" />}
        {busy ? 'Finding you…' : 'Use my current location'}
      </button>
      {message && <p role="alert" className="mt-2 text-sm font-semibold text-brand-red">{message}</p>}
      <Collapse show={places.length > 0}>
        <div className="mt-3 space-y-2">
          <p className="text-sm font-bold">Which one is yours?</p>
          {places.map((place) => (
            <button key={place.placeId} type="button"
              onClick={() => {
                onSelect(place.text, place.location, place.placeId);
                setPlaces([]);
              }}
              className="flex w-full items-start gap-3 rounded-2xl border-2 border-cocoa/15 bg-white p-3 text-left text-sm transition hover:border-brand-red hover:bg-cream">
              <PinIcon className="size-5 shrink-0 text-brand-red" />
              <span className="min-w-0 break-words">{place.text}</span>
            </button>
          ))}
          <p className="text-xs text-cocoa/60">Not listed? Type your address below.</p>
        </div>
      </Collapse>
    </div>
  );
}

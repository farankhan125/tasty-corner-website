import { LIMITS } from '../../data/limits';
import { m } from 'motion/react';
import { useEffect, useState } from 'react';
import { visitContent } from '../../data/content';
import { useDeliveryDistance } from '../../hooks/useDeliveryDistance';
import { useEircodeLookup } from '../../hooks/useEircodeLookup';
import { SPRING_SOFT } from '../../motion/tokens';
import { getEircodeLocation } from '../../services/eircodeService';
import { EIRCODE_PATTERN, formatEircode } from '../../utils/checkoutValidation';
import { applyFormat, formatNotes } from '../../utils/customerFields';
import { maxKm } from '../../utils/pricing';
import AddressAutocomplete from '../checkout/AddressAutocomplete';
import EircodeResults from '../checkout/EircodeResults';
import CurrentLocation from '../checkout/CurrentLocation';
import FormField from '../checkout/FormField';
import Button from '../ui/Button';

const STORAGE_KEY = 'tasty-corner-delivery-details-v1';

const text = (value) => (typeof value === 'string' ? value : '');

// A suggestion is only usable with its text and both coordinates.
const validPick = (pick) =>
  typeof pick?.text === 'string' &&
  Number.isFinite(pick.location?.latitude) &&
  Number.isFinite(pick.location?.longitude)
    ? pick
    : null;

// Restores the saved details, ignoring anything that looks corrupted.
function loadDetails() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    saved = null;
  }
  return {
    mode: saved?.mode === 'eircode' ? 'eircode' : 'address',
    address: text(saved?.address),
    pick: validPick(saved?.pick),
    eircode: text(saved?.eircode),
    eircodeAddress: text(saved?.eircodeAddress),
    landmark: text(saved?.landmark),
  };
}

// The checkout page's delivery address section, for use inside the order pop-up.
// `blank` starts empty and leaves the checkout draft alone (used by the account page).
export default function DeliveryDetails({ onSwitchToCollection, onConfirm, blank = false }) {
  const [saved] = useState(() =>
    blank
      ? { mode: 'address', address: '', pick: null, eircode: '', eircodeAddress: '', landmark: '' }
      : loadDetails(),
  ); // read storage once, on mount
  const [mode, setMode] = useState(saved.mode);
  const [address, setAddress] = useState(saved.address);
  const [pick, setPick] = useState(saved.pick); // { text, location } from the suggestions
  const [eircode, setEircode] = useState(saved.eircode);
  const [eircodeAddress, setEircodeAddress] = useState(saved.eircodeAddress);
  const [landmark, setLandmark] = useState(saved.landmark);
  const [submitted, setSubmitted] = useState(false);

  // Keep the details across refreshes. Lookup and distance results are not saved.
  useEffect(() => {
    if (blank) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ mode, address, pick, eircode, eircodeAddress, landmark }),
      );
    } catch {
      // Storage can be unavailable (private mode, full disk). The form still works for this visit.
    }
  }, [blank, mode, address, pick, eircode, eircodeAddress, landmark]);

  const usingEircode = mode === 'eircode';
  const lookup = useEircodeLookup(eircode, usingEircode);
  // One result is chosen automatically. With several, the customer picks one.
  const selectedAddress =
    lookup.addresses.length === 1
      ? lookup.addresses[0]
      : lookup.addresses.includes(eircodeAddress)
        ? eircodeAddress
        : '';

  const pickedLocation = pick?.text === address ? pick.location : null;
  const eircodeLocation = lookup.status === 'done' ? getEircodeLocation(eircode.trim()) : null;
  const distance = useDeliveryDistance(usingEircode ? eircodeLocation : pickedLocation);
  const distanceFailed = distance.status === 'error' || (lookup.status === 'done' && !eircodeLocation);
  const outOfRange = distance.km > maxKm;

  const addressLabel = usingEircode ? selectedAddress || eircode.trim() : address;
  const outOfRangeMessage = `${addressLabel} is outside our ${maxKm} km delivery area. Change your address or switch to collection.`;
  const failedMessage = `We couldn't check the distance. Try another address, choose collection or call us on ${visitContent.phone.display}.`;

  const addressError =
    submitted && !usingEircode && !pickedLocation ? 'Please choose your address from the list.' : undefined;
  const eircodeError =
    submitted && usingEircode && !EIRCODE_PATTERN.test(eircode.trim())
      ? 'Enter a valid Eircode, for example E91 F7Y0.'
      : undefined;

  const checking = lookup.status === 'loading' || distance.status === 'loading';
  const chosenAddress = usingEircode ? selectedAddress : pickedLocation ? address : '';
  // Typed text only counts once it has been chosen from the suggestions.
  const notPicked = !usingEircode && address.trim() !== '' && !pickedLocation;

  // Shows what is missing, or confirms an address that is inside the delivery area.
  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    if (chosenAddress && distance.status === 'done' && !outOfRange) {
      onConfirm({
        label: chosenAddress,
        landmark: landmark.trim(),
        details: { mode, address, pick, eircode, eircodeAddress: selectedAddress, landmark },
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Styled like the Delivery / Collection switch on the hero card. */}
      <fieldset>
        <legend className="sr-only">Give us your address or your Eircode</legend>
        <div className="relative grid grid-cols-2 rounded-full bg-cocoa/10 p-1">
          <m.span
            className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-brand-yellow shadow"
            initial={false}
            animate={{ x: usingEircode ? '100%' : '0%' }}
            transition={SPRING_SOFT}
            aria-hidden="true"
          />
          {[
            ['address', 'Address'],
            ['eircode', 'Eircode'],
          ].map(([value, label]) => (
            <label
              key={value}
              className="relative cursor-pointer rounded-full py-2.5 text-center font-bold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-red"
            >
              <input
                type="radio"
                name="modalAddressMode"
                value={value}
                checked={mode === value}
                onChange={() => {
                  setMode(value);
                  setSubmitted(false);
                }}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Both stay mounted, so switching keeps what was typed. */}
      <div className={usingEircode ? 'hidden' : ''}>
        <CurrentLocation
          onSelect={(text, location, placeId) => {
            setAddress(text);
            setPick({ text, location, placeId });
          }}
        />
        <AddressAutocomplete
          value={address}
          error={addressError}
          onBlur={() => {}}
          onType={(text) => {
            setAddress(text);
            setPick(null);
          }}
          onSelect={(text, location, placeId) => setPick({ text, location, placeId })}
        />
      </div>

      <div className={usingEircode ? '' : 'hidden'}>
        <FormField
          name="eircode"
          label="Eircode"
          error={eircodeError}
          hint={lookup.status === 'idle' ? 'Seven characters, for example E91 F7Y0.' : undefined}
        >
          {(props) => (
            <input
              {...props}
              type="text"
              autoComplete="postal-code"
              autoCapitalize="characters"
              placeholder="E91 F7Y0"
              value={eircode}
              onChange={(event) => setEircode(formatEircode(event.target.value))}
            />
          )}
        </FormField>
        <EircodeResults
          status={lookup.status}
          addresses={lookup.addresses}
          selected={selectedAddress}
          onSelect={setEircodeAddress}
          error={submitted && lookup.status === 'done' && !selectedAddress ? 'Please select your address.' : undefined}
        />
      </div>

      {(outOfRange || distanceFailed) && (
        <div role="alert" className="rounded-xl bg-brand-red/10 px-4 py-3 text-sm font-semibold text-brand-red">
          <p>{outOfRange ? outOfRangeMessage : failedMessage}</p>
          {onSwitchToCollection && <button
            type="button"
            onClick={onSwitchToCollection}
            className="mt-2 font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            Switch to collection
          </button>}
        </div>
      )}

      <FormField name="landmark" label="Landmark or delivery instructions" optional>
        {(props) => (
          <input
            {...props}
            type="text"
            placeholder="Near the green gate, ring the bell"
            maxLength={LIMITS.landmark}
            value={landmark}
            autoCapitalize="sentences"
            onChange={(event) => {
              applyFormat(event.target, formatNotes);
              setLandmark(event.target.value);
            }}
          />
        )}
      </FormField>

      <Button as="button" type="submit" size="lg" className="w-full" disabled={checking || outOfRange || notPicked}>
        {checking ? 'Checking address…' : 'Confirm address'}
      </Button>
    </form>
  );
}
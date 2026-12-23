import { useEffect, useState } from 'react';
import { lookupEircode } from '../services/eircodeService';
import { EIRCODE_PATTERN } from '../utils/checkoutValidation';

const WAIT_MS = 1000;

export function useEircodeLookup(value, enabled) {
  const trimmed = value.trim();
  const eircode = enabled && EIRCODE_PATTERN.test(trimmed) ? trimmed : '';
  const [result, setResult] = useState({ eircode: '', status: 'idle', addresses: [] });

  useEffect(() => {
    if (!eircode) return;
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const addresses = await lookupEircode(eircode, { signal: controller.signal });
        if (controller.signal.aborted) return;
        setResult({ eircode, status: addresses.length ? 'done' : 'empty', addresses });
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error(error);
        setResult({ eircode, status: 'error', addresses: [] });
      }
    }, WAIT_MS);

    // Runs when the Eircode changes: cancels the wait and any request in progress
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [eircode]);

  if (!eircode) return { status: 'idle', addresses: [] };
  // Never show the result of a different Eircode
  return result.eircode === eircode ? result : { status: 'loading', addresses: [] };
}
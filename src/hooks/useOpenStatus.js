import { useEffect, useState } from 'react';
import { getOpenStatus } from '../utils/openingHours';

// Re-checks every minute so the tag stays right if the page is left open.
export function useOpenStatus(hours, timeZone) {
  const [status, setStatus] = useState(() => getOpenStatus(hours, timeZone));

  useEffect(() => {
    const update = () => setStatus(getOpenStatus(hours, timeZone));
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [hours, timeZone]);

  return status;
}
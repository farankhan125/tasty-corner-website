import { visitContent } from '../data/content';
import { getOpenStatus } from '../utils/openingHours';
import { useOpenStatus } from './useOpenStatus';

const { hours, timeZone } = visitContent;

// For click handlers: checks the time at this exact moment.
export const getShopStatus = () => getOpenStatus(hours, timeZone);

// For screens: re-checks every minute.
export const useShopStatus = () => useOpenStatus(hours, timeZone);

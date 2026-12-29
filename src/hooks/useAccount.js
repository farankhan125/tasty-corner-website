import { useSyncExternalStore } from 'react';
import { getAccount, subscribeAccount } from '../services/authService';

export const useAccount = () => useSyncExternalStore(subscribeAccount, getAccount);

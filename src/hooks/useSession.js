import { useEffect, useState } from 'react';
import { supabase } from '../services/authService';

export function useSession() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    if (!supabase) return undefined;
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  return session;
}

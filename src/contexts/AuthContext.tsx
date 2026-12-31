import { useEffect, useState, type ReactNode } from 'react';
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { readExpiry } from '../lib/supabase';
import { AuthContext } from './useAuth';

const resetRequested = () => /(?:#|&)type=recovery(?:&|$)/.test(location.hash);

export function AuthProvider({ children, booted, client }: { children: ReactNode; booted: boolean; client: SupabaseClient | null }) {
  const [session, setSession] = useState<Session | null>(null);
  const [hasChecked, setHasChecked] = useState(false);
  const loading = !booted || Boolean(client && !hasChecked);
  const [recovering, setRecovering] = useState(resetRequested);
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    if (!client) return;
    const { data: { subscription } } = client.auth.onAuthStateChange((event, next) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      if (event === 'SIGNED_OUT') setRecovering(false);
      if (next) setDemo(false);
      setSession(next);
      setHasChecked(true);
    });
    return () => subscription.unsubscribe();
  }, [client]);
  useEffect(() => {
    if (!session || !client) return;
    const check = () => {
      if (readExpiry() && Date.now() >= readExpiry()) void client.auth.signOut({ scope: 'local' });
    };
    const timer = window.setInterval(check, 60000);
    window.addEventListener('focus', check);
    return () => { clearInterval(timer); window.removeEventListener('focus', check); };
  }, [client, session]);
  const finishRecovery = () => {
    setRecovering(false);
    history.replaceState(null, '', location.pathname);
  };
  const signOut = async () => {
    if (client) {
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (error) throw error;
    }
    setSession(null);
    setDemo(false);
    finishRecovery();
  };
  const preview = () => { if (!client && !loading) setDemo(true); };
  return <AuthContext.Provider value={{ client, session, loading, recovering, finishRecovery, signOut, demo, preview }}>{children}</AuthContext.Provider>;
}

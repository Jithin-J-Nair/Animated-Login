import { createContext, useContext } from 'react';
import type { Session, SupabaseClient } from '@supabase/supabase-js';

interface AuthState {
  client: SupabaseClient | null;
  session: Session | null;
  loading: boolean;
  recovering: boolean;
  finishRecovery: () => void;
  signOut: () => Promise<void>;
  demo: boolean;
  preview: () => void;
}

export const AuthContext = createContext<AuthState | null>(null);
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('AuthProvider is required');
  return value;
}

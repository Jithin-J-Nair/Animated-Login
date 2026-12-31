import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type PublicConfig = { url?: string; anon?: string; googleId?: string; googleProxy?: string };
const env = import.meta.env;
export const publicConfig: PublicConfig = {
  url: env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL,
  anon: env.VITE_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  googleId: env.VITE_GOOGLE_CLIENT_ID,
  googleProxy: env.VITE_GOOGLE_AUTH_PROXY,
};
const sessionKey = 'curriculum-session';
const expiresKey = 'curriculum-expires';
const temporaryKey = 'curriculum-temporary';
const month = 30 * 86400000;
const memory = new Map<string, string>();
function read(store: 'localStorage' | 'sessionStorage', key: string) {
  try { return window[store].getItem(key); } catch { return memory.get(key) ?? null; }
}
function write(store: 'localStorage' | 'sessionStorage', key: string, value: string | null) {
  try {
    if (value === null) window[store].removeItem(key);
    else window[store].setItem(key, value);
  } catch {
    if (value === null) memory.delete(key);
    else memory.set(key, value);
  }
}
export function setRemember(remember: boolean) {
  write('sessionStorage', temporaryKey, remember ? null : '1');
  if (remember) write('localStorage', expiresKey, String(Date.now() + month));
}
export function readExpiry() {
  if (read('sessionStorage', temporaryKey)) return 0;
  return Number(read('localStorage', expiresKey));
}
const storage = {
  getItem(key: string) {
    if (read('sessionStorage', temporaryKey)) return read('sessionStorage', key);
    if (key === sessionKey && readExpiry() && readExpiry() <= Date.now()) {
      write('localStorage', key, null);
      write('localStorage', expiresKey, null);
      return null;
    }
    return read('localStorage', key);
  },
  setItem(key: string, value: string) {
    const temporary = Boolean(read('sessionStorage', temporaryKey));
    if (key === sessionKey && !temporary && !readExpiry()) setRemember(true);
    write(temporary ? 'sessionStorage' : 'localStorage', key, value);
  },
  removeItem(key: string) {
    write('localStorage', key, null);
    write('sessionStorage', key, null);
    if (key === sessionKey) write('localStorage', expiresKey, null);
  },
};
export let authClient: SupabaseClient | null = null;
export function configureClient(config?: PublicConfig) {
  if (config) {
    publicConfig.url ||= config.url;
    publicConfig.anon ||= config.anon;
    publicConfig.googleProxy ||= config.googleProxy;
    publicConfig.googleId ||= config.googleId;
  }
  if (!authClient && publicConfig.url && publicConfig.anon) {
    authClient = createClient(publicConfig.url, publicConfig.anon, { auth: { storage, storageKey: sessionKey, persistSession: true, detectSessionInUrl: true } });
  }
  return authClient;
}
configureClient();

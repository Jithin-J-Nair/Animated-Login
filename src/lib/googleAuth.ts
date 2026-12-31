import { authClient, publicConfig } from './supabase';

const isMobile = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
function buildGoogleUrl(appName: string) {
  const { googleId: clientId, googleProxy: redirectUri, url: supabaseUrl, anon: supabaseAnonKey } = publicConfig;
  if (!clientId || !redirectUri) return null;
  const state = btoa(JSON.stringify({ origin: window.location.origin, appName, supabaseUrl, supabaseAnonKey }));
  return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=openid%20email%20profile&prompt=select_account&state=${encodeURIComponent(state)}`;
}
let dispose: (() => void) | undefined;
export function signInWithGoogle(appName: string, report: (message: string) => void) {
  const url = buildGoogleUrl(appName);
  const supabase = authClient;
  if (!url || !supabase) {
    report('Google sign-in is unavailable. Please use email.');
    return;
  }
  dispose?.();
  const popup = window.open(url, 'google-auth', isMobile() ? '' : 'width=500,height=600');
  if (!popup) {
    report('Please allow pop-ups to log in with Google.');
    return;
  }
  const handler = async (event: MessageEvent) => {
    if (event.source !== popup) return;
    if (event.data?.type === 'google-auth-denied') {
      dispose?.();
      report('Google sign-in was cancelled.');
      return;
    }
    if (event.data?.type !== 'google-auth-success') return;
    dispose?.();
    try {
      const { access_token, refresh_token } = event.data;
      const { error } = await supabase.auth.setSession({ access_token, refresh_token });
      if (error) throw error;
    } catch { report('Could not sign in with Google. Please try again.'); }
  };
  window.addEventListener('message', handler);
  dispose = () => window.removeEventListener('message', handler);
}

export async function handleGoogleRedirect() {
  const fragment = new URLSearchParams(window.location.hash.slice(1));
  if (!fragment.has('google_auth_popup') || !authClient) return;
  try {
    const { data, error } = await authClient.auth.getSession();
    if (!error && data.session) window.close();
  } catch { /* The form remains available if the provider declined the sign-in. */ }
}

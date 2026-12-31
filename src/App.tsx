import { useCallback, useEffect, useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/useAuth';
import { handleGoogleRedirect } from './lib/googleAuth';
import { getPortal, type Portal } from './lib/portal';
import { authClient, configureClient } from './lib/supabase';
import SignIn from './components/SignIn';
import Dashboard from './components/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import { Intro } from './components/Intro';

handleGoogleRedirect();

function Studio({ portal, problem, reload }: { portal: Portal | null; problem: string; reload: () => void }) {
  const { session, recovering, demo, signOut } = useAuth();
  const dashboard = (session || demo) && !recovering;
  const [intro, setIntro] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !window.location.hash && !window.location.search);
  const skip = useCallback(() => setIntro(false), []);
  return (
    <main className={`studio min-h-svh flex items-center justify-center ${intro ? 'entering' : ''} ${dashboard ? 'in-campus' : ''}`}>
      <div className="stage">
        <ProtectedRoute fallback={<SignIn />}>
          {portal ? <Dashboard content={portal} /> : (
            <div className="portal-loading flex flex-col items-center justify-center gap-4 text-center">
              {problem ? <><p role="alert">{problem}</p><button onClick={reload}>Try again</button><button onClick={signOut}>Log out</button></> : <span className="spinner" role="status" aria-label="Loading courses" />}
            </div>
          )}
        </ProtectedRoute>
      </div>
      {intro && <Intro onDone={skip} />}
    </main>
  );
}

export default function App() {
  const [portal, setPortal] = useState<Portal | null>(null);
  const [problem, setProblem] = useState('');
  const [ready, setReady] = useState(Boolean(authClient));
  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const data = await getPortal(signal);
      if (signal?.aborted) return;
      const isNew = !authClient;
      if (configureClient(data.publicConfig) && isNew) void handleGoogleRedirect();
      setPortal(data);
    } catch {
      if (!signal?.aborted) setProblem('Your courses could not be loaded. Please try again.');
    } finally {
      if (!signal?.aborted) setReady(true);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);
  return (
    <AuthProvider booted={ready} client={authClient}>
      <Studio portal={portal} problem={problem} reload={() => { setProblem(''); void load(); }} />
    </AuthProvider>
  );
}

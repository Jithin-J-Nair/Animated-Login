import type { ReactNode } from 'react';
import { useAuth } from '../contexts/useAuth';

export default function ProtectedRoute({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  const { session, recovering, demo } = useAuth();
  return (session || demo) && !recovering ? children : fallback;
}

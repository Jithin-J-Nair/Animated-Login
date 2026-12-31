import type { PublicConfig } from './supabase';
export interface Course {
  id: string;
  title: string;
  level: string;
  start_date: string;
  hours: number;
  description: string;
}
export interface Portal {
  overview: { headline: string; hours: number; growth: number; bars: number[]; offer_day: number; offer_month: string; tutors: number; offer_start: string; list_heading: string };
  courses: Course[];
  publicConfig?: PublicConfig;
}
export async function getPortal(signal?: AbortSignal): Promise<Portal> {
  const response = await fetch('/api/portal', { signal });
  if (!response.ok) throw new Error('Could not load the course catalogue');
  const data = await response.json();
  if (!data.overview || !Array.isArray(data.courses)) throw new Error('Incomplete catalogue');
  return data;
}
export async function pinsRequest(token: string, method = 'GET', resource?: string): Promise<string[]> {
  const response = await fetch('/api/pins', {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: resource ? JSON.stringify({ resource }) : undefined,
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('Could not load bookmarks');
  const data = await response.json();
  if (method === 'GET') return data.map((item: { resource: string }) => item.resource);
  return pinsRequest(token);
}

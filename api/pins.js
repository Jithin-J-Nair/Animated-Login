import '../server/publicAccess.js';
import supabase from './db-client.js';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    const token = req.headers.authorization?.replace(/^Bearer /, '');
    if (!token) return res.status(401).json({ error: 'Sign in first' });
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Session expired' });
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    if (req.method === 'GET') {
      const { data, error } = await db.from('study_pins').select('resource').eq('user_id', user.id).order('created_at', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method !== 'POST' && req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' });
    const { resource } = req.body || {};
    if (typeof resource !== 'string' || !/^[a-z-]{1,36}$/.test(resource)) return res.status(400).json({ error: 'Choose a resource' });
    if (req.method === 'POST') {
      if (resource !== 'feature') {
        const { data: item, error } = await supabase.from('courses').select('id').eq('id', resource).maybeSingle();
        if (error) throw error;
        if (!item) return res.status(400).json({ error: 'Course not found' });
      }
      const { data, error } = await db.from('study_pins').insert({ id: `${user.id}:${resource}`, user_id: user.id, resource }).select().single();
      if (error?.code === '23505') return res.status(200).json({ ok: true });
      if (error) throw error;
      return res.status(201).json(data);
    }
    const { error } = await db.from('study_pins').delete().eq('user_id', user.id).eq('resource', resource);
    if (error) throw error;
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('API error:', err.message);
    return res.status(500).json({ error: 'Could not access bookmarks' });
  }
}

import '../server/publicAccess.js';
import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const [summary, courses] = await Promise.all([
        supabase.from('learning_overview').select('*').eq('id', 'curriculum').single(),
        supabase.from('courses').select('*').order('position', { ascending: true }),
      ]);
      if (summary.error) throw summary.error;
      if (courses.error) throw courses.error;
      const publicConfig = {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL,
        anon: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        googleId: process.env.VITE_GOOGLE_CLIENT_ID,
        googleProxy: process.env.VITE_GOOGLE_AUTH_PROXY,
      };
      return res.status(200).json({ overview: summary.data, courses: courses.data, publicConfig });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err.message);
    return res.status(500).json({ error: 'Could not load the course catalogue' });
  }
}

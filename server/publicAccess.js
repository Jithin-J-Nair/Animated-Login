// Catalogue reads and auth.getUser also work with a publishable key. In
// deployments without a service key the shared client therefore runs under
// the anonymous RLS policies. Bookmark writes always use the user's JWT.
if (!process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  process.env.SUPABASE_SERVICE_ROLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

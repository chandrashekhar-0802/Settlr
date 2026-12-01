import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Server Supabase client using the public (anon) key. No user sessions: Settlr has no accounts.
 * Reads are cached for 60 s (Next.js data cache) so listing pages stay fast and still pick up changes within a minute.
 * Null in demo mode. Row Level Security decides what the anon key may read or insert.
 */
export function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 60 } }) },
  });
}

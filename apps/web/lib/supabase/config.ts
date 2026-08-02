/** Whether real Supabase credentials are present. Every Supabase touchpoint
 *  in this app checks this first and falls back to a clear "connect a
 *  project" state instead of crashing — same honesty pattern as the
 *  Anthropic-backed Scenario Engine / Boardroom routes. */
export const isSupabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

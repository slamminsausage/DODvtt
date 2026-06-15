import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase client.
 *
 * The app is designed to run with OR without a backend. When the env vars are
 * present, we get auth + cloud sync + (later) realtime. When they're absent
 * (e.g. a fresh clone with no .env.local), `supabase` is null and the app
 * falls back to local-only mode — see lib/stores and the AuthProvider.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isCloudEnabled = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isCloudEnabled
  ? createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;

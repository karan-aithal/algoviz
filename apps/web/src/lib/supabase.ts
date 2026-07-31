import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** False when the env vars are missing — main.tsx shows a setup screen instead
 *  of mounting the router. Throwing here would blank the page with no clue. */
export const isSupabaseConfigured = Boolean(url && anonKey);

// Placeholders keep createClient from throwing on an empty URL; nothing is ever
// called against them because the app never mounts when unconfigured.
export const supabase = createClient(
  url || "https://placeholder.supabase.co",
  anonKey || "placeholder",
  { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
);

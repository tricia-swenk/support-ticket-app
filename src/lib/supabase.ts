import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// These values come from environment variables (see .env.example).
// They are never written directly in the code.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** True when both Supabase environment variables have been filled in. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

/** The connection to the Supabase database, or null if it isn't set up yet. */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseKey!)
  : null;

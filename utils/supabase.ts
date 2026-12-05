import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// EXPO_PUBLIC_ variables are copied into the app bundle at build time, so only
// public values belong here: the project URL and the PUBLISHABLE key.
// Expo only replaces them when written exactly like this (process.env.EXPO_PUBLIC_...).
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// A readable message instead of a crash when .env is missing or incomplete.
export const supabaseConfigError: string | null =
  !supabaseUrl || !supabaseKey
    ? 'Supabase is not configured. Copy .env.example to .env, add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY, then restart Expo.'
    : null;

// null when configuration is missing; screens check supabaseConfigError first.
// This app has no login, so sessions are not stored or refreshed.
export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      })
    : null;

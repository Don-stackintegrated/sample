import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const isConfigured = !!supabaseUrl && !!supabaseAnonKey;

if (!isConfigured && typeof window !== 'undefined') {
  console.warn(
    'Tap Clash: Supabase URL or Anon Key is missing. Leaderboard saving and reading will be unavailable until NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in .env.local.'
  );
}

// Instantiate client. Use mock strings if missing to prevent next.js from failing builds/renders.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

export const hasSupabaseConfig = (): boolean => isConfigured;

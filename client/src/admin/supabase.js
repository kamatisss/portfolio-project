import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from '../lib/env';

// Only the public anon key is used in the browser. Every write is checked by RLS.
export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } })
  : null;

/** Throws a readable error from a Supabase response. */
export function unwrap({ data, error }) {
  if (error) throw new Error(friendlyError(error));
  return data;
}

function friendlyError(error) {
  const msg = error.message || '';
  if (/duplicate key.*slug/i.test(msg)) return 'That URL slug is already used. Choose another one.';
  if (/violates row-level security|permission denied/i.test(msg)) return "Your account doesn't have permission to change this.";
  if (/JWT expired|invalid JWT/i.test(msg)) return 'Your session expired. Sign in again.';
  if (/Failed to fetch|NetworkError/i.test(msg)) return "Can't reach Supabase. Check your connection and try again.";
  return msg || 'Something went wrong.';
}

import { SUPABASE_URL } from './env';

// Cheap check (no SDK) for whether this browser has a Supabase session, used only to
// show "Edit" shortcuts. Real protection is RLS + the admin auth gate.
export function hasEditorSession() {
  try {
    const ref = new URL(SUPABASE_URL).hostname.split('.')[0];
    return Boolean(localStorage.getItem(`sb-${ref}-auth-token`));
  } catch {
    return false;
  }
}

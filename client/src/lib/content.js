import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from './env';
import snapshot from '../data/snapshot.json';

const TIMEOUT_MS = 6000;

// Public reads go straight to Supabase's REST API with the anon key. RLS returns only
// visible rows. Plain fetch keeps the Supabase SDK out of the visitor bundle.
async function get(path, signal) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    signal,
  });
  if (!res.ok) throw new Error(`Content request failed (${res.status})`);
  return res.json();
}

export async function fetchPublicContent() {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const s = controller.signal;
    const [profiles, projects, skillCategories, experiences, certifications, testimonials, articles] =
      await Promise.all([
        get('public_profile?select=*&limit=1', s),
        get('projects?select=*,images:project_images(*)&order=sort_order.asc,id.asc&images.order=sort_order.asc', s),
        get('skill_categories?select=*,skills(*)&order=sort_order.asc,id.asc&skills.order=sort_order.asc', s),
        get('experiences?select=*&order=sort_order.asc,start_date.desc', s),
        get('certifications?select=*&order=sort_order.asc,issued_on.desc', s),
        get('testimonials?select=*&order=is_featured.desc,sort_order.asc', s),
        get('articles?select=*&order=sort_order.asc,published_at.desc', s),
      ]);
    return { profile: profiles[0] || null, projects, skillCategories, experiences, certifications, testimonials, articles };
  } finally {
    clearTimeout(timer);
  }
}

export const snapshotContent = snapshot;

export async function submitContact({ name, email, message, website }) {
  if (!isSupabaseConfigured) throw new Error('offline');
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/submit_contact`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ p_name: name, p_email: email, p_message: message, p_website: website || null }),
  });
  if (res.ok) return;
  const body = await res.json().catch(() => ({}));
  if (/rate_limited/.test(body.message || '')) throw new Error('rate_limited');
  if (/invalid_input/.test(body.message || '')) throw new Error('invalid_input');
  throw new Error('failed');
}

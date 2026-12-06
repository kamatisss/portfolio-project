const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Parse 'YYYY-MM-DD' (or an ISO timestamp) by its parts, so no timezone can shift the day.
function parts(value) {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(String(value || ''));
  return m ? { y: Number(m[1]), m: Number(m[2]), d: Number(m[3] || 1) } : null;
}

/** '2025-09-01' -> 'Sep 2025' */
export function formatMonth(value) {
  const p = parts(value);
  return p ? `${MONTHS[p.m - 1]} ${p.y}` : '';
}

/** '2025-09-29' -> 'Sep 29, 2025' */
export function formatDay(value) {
  const p = parts(value);
  return p ? `${MONTHS[p.m - 1]} ${p.d}, ${p.y}` : '';
}

/** Machine-readable value for <time dateTime>. */
export function isoDate(value) {
  const p = parts(value);
  return p ? `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}` : undefined;
}

export function formatRange(start, end, isCurrent) {
  const from = formatMonth(start);
  const to = isCurrent ? 'Present' : formatMonth(end);
  if (!from) return to;
  if (!to || to === from) return from;
  return `${from} – ${to}`;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function firstName(fullName) {
  return String(fullName || '').trim().split(/\s+/)[0] || '';
}

/** Only allow http(s) and mailto links from editable content. */
export function safeUrl(url) {
  const value = String(url || '').trim();
  return /^(https?:|mailto:)/i.test(value) ? value : null;
}

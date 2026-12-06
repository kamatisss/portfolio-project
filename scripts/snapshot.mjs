// Exports the PUBLIC content (read as the anon role, so RLS applies exactly as for
// visitors) to client/src/data/snapshot.json. The site uses it as an offline fallback
// if Supabase can't be reached. Also writes robots.txt and sitemap.xml when SITE_URL is set.
import fs from 'node:fs';
import { connect } from './lib/db.mjs';

const client = connect();
await client.connect();
const q = async (sql) => (await client.query(sql)).rows;
let content;
try {
  await client.query('begin');
  await client.query('set local role anon');
  const [profile] = await q('select * from public.public_profile');
  const projects = await q('select * from public.projects order by sort_order, id');
  const images = await q('select * from public.project_images order by sort_order, id');
  const cats = await q('select * from public.skill_categories order by sort_order, id');
  const skills = await q('select * from public.skills order by sort_order, id');
  content = {
    profile: profile || null,
    projects: projects.map((p) => ({ ...p, images: images.filter((i) => i.project_id === p.id) })),
    skillCategories: cats.map((c) => ({ ...c, skills: skills.filter((s) => s.category_id === c.id) })),
    experiences: await q('select * from public.experiences order by sort_order, start_date desc'),
    certifications: await q('select * from public.certifications order by sort_order, issued_on desc'),
    testimonials: await q('select * from public.testimonials order by is_featured desc, sort_order'),
    articles: await q('select * from public.articles order by sort_order, published_at desc'),
  };
  await client.query('rollback');
} finally {
  await client.end();
}

// Dates as plain YYYY-MM-DD strings, exactly like the REST API returns them.
const replacer = function (key, value) {
  const raw = this[key];
  if (raw instanceof Date) {
    return /(_date|_on)$/.test(key) ? raw.toLocaleDateString('en-CA') : raw.toISOString();
  }
  return value;
};
fs.mkdirSync('client/src/data', { recursive: true });
fs.writeFileSync('client/src/data/snapshot.json', JSON.stringify(content, replacer, 2) + '\n');
console.log(`Snapshot written: ${content.projects.length} projects, ${content.experiences.length} experiences.`);

const site = (process.env.SITE_URL || '').replace(/\/+$/, '');
const robots = ['User-agent: *', 'Disallow: /admin', ...(site ? [`Sitemap: ${site}/sitemap.xml`] : [])].join('\n') + '\n';
fs.writeFileSync('client/public/robots.txt', robots);
if (site) {
  const urls = ['/', ...content.projects.map((p) => `/projects/${p.slug}`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${site}${u}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
  fs.writeFileSync('client/public/sitemap.xml', xml);
  console.log('robots.txt and sitemap.xml written for', site);
} else {
  console.log('SITE_URL not set: robots.txt written without a sitemap.');
}

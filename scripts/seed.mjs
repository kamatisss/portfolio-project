// Fills an empty database with the starting content in seed-content.mjs.
// Refuses to run if content already exists (use --force to wipe content first;
// contact messages are never touched).
import { connect } from './lib/db.mjs';
import * as c from './seed-content.mjs';

const force = process.argv.includes('--force');
const client = connect();
await client.connect();

const insert = async (table, row) => {
  const keys = Object.keys(row);
  const sql = `insert into public.${table} (${keys.join(', ')}) values (${keys.map((_, i) => `$${i + 1}`).join(', ')}) returning id`;
  return (await client.query(sql, keys.map((k) => (k === 'sections' ? JSON.stringify(row[k]) : row[k])))).rows[0].id;
};

try {
  const { rows } = await client.query('select count(*)::int as n from public.profile');
  if (rows[0].n > 0 && !force) {
    console.log('Content already exists. Nothing changed. (Use --force to replace all content.)');
    process.exit(0);
  }
  await client.query('begin');
  if (force) {
    await client.query(`truncate public.profile, public.projects, public.project_images, public.skill_categories,
      public.skills, public.experiences, public.certifications, public.testimonials, public.articles restart identity cascade`);
  }
  await insert('profile', { id: 1, ...c.profile });

  const projectIds = {};
  for (const [i, p] of c.projects.entries()) projectIds[p.slug] = await insert('projects', { ...p, sort_order: i });

  for (const [i, cat] of c.skillCategories.entries()) {
    const catId = await insert('skill_categories', { name: cat.name, sort_order: i });
    for (const [j, [name, slug]] of cat.skills.entries()) {
      await insert('skills', { category_id: catId, name, project_id: slug ? projectIds[slug] : null, sort_order: j });
    }
  }
  for (const [i, e] of c.experiences.entries()) await insert('experiences', { ...e, sort_order: i });
  for (const [i, x] of c.certifications.entries()) await insert('certifications', { ...x, sort_order: i });
  for (const [i, x] of c.testimonials.entries()) await insert('testimonials', { ...x, sort_order: i });
  for (const [i, x] of c.articles.entries()) await insert('articles', { ...x, sort_order: i });
  await client.query('commit');
  console.log('Seeded starting content.');
} catch (err) {
  await client.query('rollback').catch(() => {});
  throw err;
} finally {
  await client.end();
}

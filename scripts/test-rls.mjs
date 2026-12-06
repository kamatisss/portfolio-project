// Verifies the security model against the real database inside a transaction
// that is always rolled back, so nothing is changed.
import { connect } from './lib/db.mjs';

const client = connect();
await client.connect();
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`); };
const sp = async (fn) => {
  await client.query('savepoint t');
  try { return await fn(); } catch (e) { return e; } finally { await client.query('rollback to savepoint t'); }
};
const as = async (role, sub) => {
  await client.query('reset role');
  await client.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify(sub ? { sub, role } : { role })]);
  await client.query(`select set_config('request.headers', $1, true)`, [JSON.stringify({ 'x-forwarded-for': '203.0.113.7', 'user-agent': 'rls-test' })]);
  await client.query(`set local role ${role}`);
};
const denied = (r) => r instanceof Error;

try {
  await client.query('begin');
  const adminId = '00000000-0000-4000-8000-00000000a001';
  const userId = '00000000-0000-4000-8000-00000000b002';
  await client.query(`insert into auth.users (id, email, aud, role) values ($1,'rls-admin@test.invalid','authenticated','authenticated'),
                      ($2,'rls-user@test.invalid','authenticated','authenticated')`, [adminId, userId]);
  await client.query('insert into public.admin_users (user_id) values ($1)', [adminId]);
  await client.query(`insert into public.projects (slug, title, visible) values ('rls-hidden-test','Hidden', false)`);
  await client.query(`update public.profile set phone = '+63 900 000 0000', show_phone = false`);

  // --- anon ---
  await as('anon');
  const projects = (await client.query('select slug, visible from public.projects')).rows;
  check('anon reads visible projects', projects.length > 0);
  check('anon cannot see hidden projects', projects.every((p) => p.visible));
  check('anon cannot see hidden certifications', (await client.query('select * from public.certifications where not visible')).rows.length === 0);
  const pr = await sp(() => client.query('select * from public.profile'));
  check('anon cannot read profile table directly', denied(pr) || pr.rows.length === 0);
  check('anon public_profile hides phone when show_phone is off', (await client.query('select phone from public.public_profile')).rows[0].phone === null);
  check('anon cannot read contact messages', denied(await sp(() => client.query('select * from public.contact_messages'))));
  check('anon cannot insert contact messages directly', denied(await sp(() => client.query(`insert into public.contact_messages (name,email,message) values ('a','a@b.co','x')`))));
  check('anon cannot insert projects', denied(await sp(() => client.query(`insert into public.projects (slug,title) values ('x','x')`))));
  const upd = await sp(() => client.query(`update public.projects set title = 'hacked'`));
  check('anon update affects no rows', !denied(upd) ? upd.rowCount === 0 : true);
  const del = await sp(() => client.query(`delete from public.experiences`));
  check('anon delete affects no rows', !denied(del) ? del.rowCount === 0 : true);
  check('anon cannot read admin_users', denied(await sp(() => client.query('select * from public.admin_users'))));
  check('anon cannot upload to storage', denied(await sp(() => client.query(`insert into storage.objects (bucket_id, name) values ('portfolio','x.png')`))));

  // contact form
  check('submit_contact accepts a valid message', !denied(await sp(() => client.query(`select public.submit_contact('Ana','ana@example.com','Hello')`))));
  check('submit_contact rejects a bad email', denied(await sp(() => client.query(`select public.submit_contact('Ana','nope','Hello')`))));
  await client.query('savepoint burst');
  let lastErr = null;
  for (let i = 0; i < 4; i++) {
    try { await client.query(`select public.submit_contact('Ana','ana@example.com','Hello ${i}')`); }
    catch (e) { lastErr = e; break; }
  }
  check('submit_contact rate-limits the 4th message in 10 minutes', lastErr && /rate_limited/.test(lastErr.message));
  await client.query('rollback to savepoint burst');
  await client.query('reset role');
  const before = (await client.query('select count(*)::int n from public.contact_messages')).rows[0].n;
  await as('anon');
  await client.query(`select public.submit_contact('Bot','bot@example.com','spam','http://spam')`);
  await client.query('reset role');
  check('honeypot submission is silently dropped', (await client.query('select count(*)::int n from public.contact_messages')).rows[0].n === before);

  // --- signed-in non-admin ---
  await as('authenticated', userId);
  check('non-admin user cannot see hidden rows', (await client.query(`select * from public.projects where slug='rls-hidden-test'`)).rows.length === 0);
  const u2 = await sp(() => client.query(`update public.projects set title='hacked'`));
  check('non-admin user cannot update content', !denied(u2) ? u2.rowCount === 0 : true);
  const nm = await sp(() => client.query('select count(*)::int n from public.contact_messages'));
  check('non-admin user sees zero contact messages', denied(nm) || nm.rows[0].n === 0);

  // --- admin ---
  await as('authenticated', adminId);
  check('admin sees hidden rows', (await client.query(`select * from public.projects where slug='rls-hidden-test'`)).rows.length === 1);
  check('admin reads profile with phone', (await client.query('select phone from public.profile')).rows[0]?.phone === '+63 900 000 0000');
  const au = await sp(() => client.query(`update public.projects set title = title`));
  check('admin can update content', !denied(au) && au.rowCount > 0);
  check('admin can read contact messages', !denied(await sp(() => client.query('select * from public.contact_messages'))));
  check('admin can upload to storage', !denied(await sp(() => client.query(`insert into storage.objects (bucket_id, name, owner) values ('portfolio','rls-test.png', $1)`, [adminId]))));
} finally {
  await client.query('rollback').catch(() => {});
  await client.end();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;

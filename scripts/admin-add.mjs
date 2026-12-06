// Grants admin rights to an existing Supabase Auth user.
// Create the user first: Supabase Dashboard > Authentication > Users > Add user.
// Usage: npm run admin:add -- you@example.com
import { connect } from './lib/db.mjs';

const email = (process.argv[2] || '').trim().toLowerCase();
if (!email.includes('@')) {
  console.error('Usage: npm run admin:add -- you@example.com');
  process.exit(1);
}
const client = connect();
await client.connect();
try {
  const { rows } = await client.query('select id from auth.users where lower(email) = $1', [email]);
  if (!rows.length) {
    console.error(`No Supabase Auth user with that email. Create it first in Dashboard > Authentication > Users > Add user.`);
    process.exitCode = 1;
  } else {
    await client.query('insert into public.admin_users (user_id) values ($1) on conflict do nothing', [rows[0].id]);
    console.log('Admin access granted. Sign in at /admin.');
  }
} finally {
  await client.end();
}

// Applies supabase/migrations/*.sql in order, once each, inside a transaction.
import fs from 'node:fs';
import path from 'node:path';
import { connect } from './lib/db.mjs';

const dir = path.resolve('supabase/migrations');
const client = connect();
await client.connect();
try {
  await client.query(`create schema if not exists app_private;
    create table if not exists app_private.schema_migrations (
      name text primary key, applied_at timestamptz not null default now())`);
  const done = new Set((await client.query('select name from app_private.schema_migrations')).rows.map((r) => r.name));
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  let applied = 0;
  for (const file of files) {
    if (done.has(file)) continue;
    process.stdout.write(`Applying ${file} ... `);
    await client.query('begin');
    try {
      await client.query(fs.readFileSync(path.join(dir, file), 'utf8'));
      await client.query('insert into app_private.schema_migrations (name) values ($1)', [file]);
      await client.query('commit');
      console.log('done');
      applied++;
    } catch (err) {
      await client.query('rollback');
      console.log('failed');
      throw err;
    }
  }
  console.log(applied ? `${applied} migration(s) applied.` : 'Database is up to date.');
} finally {
  await client.end();
}

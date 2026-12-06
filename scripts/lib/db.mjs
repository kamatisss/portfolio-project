// Shared Postgres connection for local maintenance scripts (never shipped to the browser).
import 'dotenv/config';
import pg from 'pg';

export function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('DATABASE_URL is not set. Copy .env.example to .env and add your Supabase connection string.');
    process.exit(1);
  }
  return new pg.Client({
    connectionString: url,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 20000,
  });
}

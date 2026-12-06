const { Pool } = require('pg');
const path = require('path');
const fs = require('fs');

// Load environment variables from local .env if present (server/ or root)
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

// Dynamic SSL Configuration for Supabase PostgreSQL
// Cloud DBs (Aiven, Neon, Supabase) require SSL with rejectUnauthorized: false
const sslEnv = (process.env.PGSSL || '').trim().toLowerCase();
const isLocalDb = (process.env.PGHOST === 'localhost' || process.env.PGHOST === '127.0.0.1') && !sslEnv;
const isSslDisabled = sslEnv === 'disable' || sslEnv === 'false' || isLocalDb;
const sslConfig = isSslDisabled ? false : { rejectUnauthorized: false };

// Support both unified connection URL (DATABASE_URL) and individual PG credentials
const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: sslConfig,
      max: process.env.PGPOOL_MAX ? parseInt(process.env.PGPOOL_MAX, 10) : 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 20000,
    }
  : {
      host: process.env.PGHOST,
      port: process.env.PGPORT ? parseInt(process.env.PGPORT, 10) : 5432,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE,
      ssl: sslConfig,
      max: process.env.PGPOOL_MAX ? parseInt(process.env.PGPOOL_MAX, 10) : 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 20000,
    };

const pool = new Pool(poolConfig);

pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client:', err.message);
});

// Create tables if they don't exist yet (idempotent)
async function ensureSchema() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(sql);
}

module.exports = {
  pool,
  ensureSchema,
  query: (text, params) => pool.query(text, params),
};

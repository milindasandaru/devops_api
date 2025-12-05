import 'dotenv/config.js';

// Support two DB clients:
// - Neon HTTP (used when a Neon connection string is supplied)
// - node-postgres (used when DATABASE_URL is a regular postgres:// URL)

import { neon } from '@neondatabase/serverless';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';

// Import node-postgres and drizzle node-postgres adapter lazily so this file
// works both in environments that only need Neon and when running locally
// against a standard Postgres server.
let db;
let sql; // only set for neon

// Provide a sensible local fallback for development pointing at the
// docker-compose Postgres service (container name `postgres-local`). This
// fallback only matters if you run the app locally without setting
// DATABASE_URL explicitly.
if (process.env.NODE_ENV === 'development') {
  process.env.DATABASE_URL =
    process.env.DATABASE_URL ||
    'postgres://devuser:devpass@postgres-local:5432/devdb';
}

const DATABASE_URL = process.env.DATABASE_URL;

if (DATABASE_URL && DATABASE_URL.startsWith('postgres://')) {
  // Use node-postgres + drizzle node-postgres adapter for regular Postgres
  // URLs (local Docker or hosted Postgres instances).
  // Import lazily to avoid loading pg when running in serverless/neon-only
  // environments.
  const { Pool } = await import('pg');
  const { drizzle: drizzlePg } = await import('drizzle-orm/node-postgres');

  const pool = new Pool({ connectionString: DATABASE_URL });
  db = drizzlePg(pool);
} else {
  // Assume a Neon HTTP URL or leave to neon() to handle.
  sql = neon(DATABASE_URL);
  db = drizzleNeon(sql);
}

export { db, sql };

import 'dotenv/config.js';

import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

// For local development, provide a sensible fallback DATABASE_URL that points
// to the Postgres container started by docker-compose (container name
// `postgres-local`). This avoids referencing any undefined neon-specific
// globals and makes the code robust across environments.
if (process.env.NODE_ENV === 'development') process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgres://devuser:devpass@postgres-local:5432/devdb';

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql);

export { db, sql };

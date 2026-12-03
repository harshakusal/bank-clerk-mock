import pg from 'pg';
import { makeApp, SCHEMA } from './app.js';

const url = process.env.DATABASE_URL;
if (!url) { console.error('DATABASE_URL is not set'); process.exit(1); }
const pool = new pg.Pool({ connectionString: url, max: 5, ssl: /sslmode=require/.test(url) ? { rejectUnauthorized: false } : undefined });
await pool.query(SCHEMA);
const port = Number(process.env.PORT) || 8080;
makeApp(pool).listen(port, '0.0.0.0', () => console.log(`prepnova-api listening on ${port}`));

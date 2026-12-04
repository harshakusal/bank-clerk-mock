// Bundles src/app.ts + a Bun entry into one file for a Railway Function (no repo access needed).
import { readFileSync, writeFileSync } from 'node:fs';
const strip = (t) => t.replace(/^import .*$/gm, '').replace(/^export /gm, '');
const analytics = strip(readFileSync(new URL('./src/analytics.ts', import.meta.url), 'utf8'));
const appSrc = readFileSync(new URL('./src/app.ts', import.meta.url), 'utf8')
  .replace("import express, { type Request, type Response, type NextFunction } from 'express';", "import express, { type Request, type Response, type NextFunction } from 'express@4';\nimport pg from 'pg@8';")
  .replace(/^import \{ mountAnalytics.*$/m, "import { createHash, timingSafeEqual, scryptSync, randomBytes } from 'node:crypto';")
  .replace(/^export /gm, '');
const app = appSrc;
const entry = `
// ---------- entry (Railway Function, Bun runtime) ----------
const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');
const pool = new pg.Pool({ connectionString: url, max: 5 });
await pool.query(SCHEMA);
try { await pool.query(ANALYTICS_SCHEMA); } catch (e) { console.error('analytics schema failed', e); }
const port = Number(process.env.PORT) || 8080;
makeApp(pool, { adminKey: process.env.ADMIN_KEY }).listen(port, '0.0.0.0', () => console.log('prepnova-api listening on ' + port));
`;
writeFileSync(new URL('./function.ts', import.meta.url), '// GENERATED from src/app.ts + src/analytics.ts by make-function.mjs — edit those instead.\n' + app + '\n' + analytics + entry);
console.log('wrote function.ts');

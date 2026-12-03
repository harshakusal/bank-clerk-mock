// Bundles src/app.ts + a Bun entry into one file for a Railway Function (no repo access needed).
import { readFileSync, writeFileSync } from 'node:fs';
const app = readFileSync(new URL('./src/app.ts', import.meta.url), 'utf8')
  .replace("import express, { type Request, type Response, type NextFunction } from 'express';", "import express, { type Request, type Response, type NextFunction } from 'express@4';\nimport pg from 'pg@8';")
  .replace(/^export /gm, '');
const entry = `
// ---------- entry (Railway Function, Bun runtime) ----------
const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');
const pool = new pg.Pool({ connectionString: url, max: 5 });
await pool.query(SCHEMA);
const port = Number(process.env.PORT) || 8080;
makeApp(pool).listen(port, '0.0.0.0', () => console.log('prepnova-api listening on ' + port));
`;
writeFileSync(new URL('./function.ts', import.meta.url), '// GENERATED from src/app.ts by make-function.mjs — edit src/app.ts instead.\n' + app + entry);
console.log('wrote function.ts');

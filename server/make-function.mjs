// Bundles src/app.ts + src/analytics.ts + src/core.ts + a Bun entry into one file for a Railway Function (no repo access needed).
import { readFileSync, writeFileSync } from 'node:fs';
const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const strip = (t) => t.replace(/^import [\s\S]*?;$/gm, '').replace(/^export /gm, '');
const header = `// GENERATED from src/app.ts + src/analytics.ts + src/core.ts by make-function.mjs — edit those instead.
import express, { type Request, type Response, type NextFunction, type Express } from 'express@4';
import pg from 'pg@8';
import bcrypt from 'bcryptjs@2';
import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual, scryptSync } from 'node:crypto';
`;
const entry = `
// ---------- entry (Railway Function, Bun runtime) ----------
const env = process.env;
const url = env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');
const pool = new pg.Pool({ connectionString: url, max: 8 });
await pool.query(SCHEMA);
try { await pool.query(ANALYTICS_SCHEMA); } catch (e) { console.error('analytics schema failed', e); }
await pool.query(CORE_SCHEMA);
const port = Number(env.PORT) || 8080;
makeApp(pool, {
  adminKey: env.ADMIN_KEY,
  aiEnv: env.AI_API_KEY ? env : { AI_API_KEY: env.GEMINI_API_KEY, AI_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta/openai', AI_MODEL: env.GEMINI_MODEL || 'gemini-3.5-flash-lite', AI_DAILY_CAP: env.AI_DAILY_CAP || '1500' },
  core: { jwtSecret: env.JWT_SECRET, geminiKey: env.GEMINI_API_KEY, geminiModel: env.GEMINI_MODEL, userDailyAI: Number(env.AI_USER_DAILY) || 20, guestDailyAI: Number(env.AI_GUEST_DAILY) || 5, globalDailyAI: Number(env.AI_GLOBAL_DAILY) || 5000 },
}).listen(port, '0.0.0.0', () => console.log('prepnova-api listening on ' + port));
`;
const out = header + strip(read('./src/app.ts')) + '\n' + strip(read('./src/analytics.ts')) + '\n' + strip(read('./src/core.ts')) + entry;
writeFileSync(new URL('./function.ts', import.meta.url), out);
console.log('wrote function.ts', out.length, 'bytes');

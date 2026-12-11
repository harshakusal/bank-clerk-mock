import pg from 'pg';
import { makeApp, SCHEMA } from './app.js';
import { ANALYTICS_SCHEMA } from './analytics.js';
import { CORE_SCHEMA } from './core.js';

const env = process.env;
const url = env.DATABASE_URL;
if (!url) { console.error('DATABASE_URL is not set'); process.exit(1); }
const pool = new pg.Pool({ connectionString: url, max: 8, ssl: /sslmode=require/.test(url) ? { rejectUnauthorized: false } : undefined });
await pool.query(SCHEMA); await pool.query(ANALYTICS_SCHEMA); await pool.query(CORE_SCHEMA);
const port = Number(env.PORT) || 8080;
makeApp(pool, {
  adminKey: env.ADMIN_KEY,
  // Legacy OpenAI-compatible /ai/chat proxy → Gemini's OpenAI-compatible endpoint when only GEMINI_API_KEY is set.
  aiEnv: env.AI_API_KEY ? env : { AI_API_KEY: env.GEMINI_API_KEY, AI_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta/openai', AI_MODEL: env.GEMINI_MODEL || 'gemini-3.5-flash-lite', AI_DAILY_CAP: env.AI_DAILY_CAP || '1500' },
  core: { jwtSecret: env.JWT_SECRET, geminiKey: env.GEMINI_API_KEY, geminiModel: env.GEMINI_MODEL, userDailyAI: Number(env.AI_USER_DAILY) || 20, guestDailyAI: Number(env.AI_GUEST_DAILY) || 5, globalDailyAI: Number(env.AI_GLOBAL_DAILY) || 5000 },
}).listen(port, '0.0.0.0', () => console.log(`prepnova-api listening on ${port}`));

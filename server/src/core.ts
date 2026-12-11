// PrepNova core API: real accounts (bcrypt + JWT), guest→account migration, attempts, live percentile & leaderboard,
// weak-topic analytics, bookmarks, SM-2 flashcards, study streaks, and the Gemini AI tutor proxy (cached + rate limited).
// All routes live under /api. Top-level names are prefixed (core*) because make-function.mjs concatenates files.
import type { Express, Request, Response, NextFunction } from 'express';
import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Bad, rateLimit, type Db } from './app.js';

export const CORE_SCHEMA = `
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL, name TEXT NOT NULL, pw_hash TEXT NOT NULL, target_exam TEXT, language TEXT NOT NULL DEFAULT 'en', is_test BOOLEAN NOT NULL DEFAULT false, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), last_login TIMESTAMPTZ);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_uq ON users (lower(email));
CREATE TABLE IF NOT EXISTS mock_attempts (id TEXT PRIMARY KEY, owner_key TEXT NOT NULL, user_id TEXT, guest_id TEXT, client_id TEXT NOT NULL, exam_id TEXT, title TEXT, kind TEXT, level TEXT, total INT NOT NULL DEFAULT 0, attempted INT NOT NULL DEFAULT 0, correct INT NOT NULL DEFAULT 0, wrong INT NOT NULL DEFAULT 0, skipped INT NOT NULL DEFAULT 0, score DOUBLE PRECISION NOT NULL DEFAULT 0, max DOUBLE PRECISION NOT NULL DEFAULT 0, pct DOUBLE PRECISION NOT NULL DEFAULT 0, accuracy DOUBLE PRECISION NOT NULL DEFAULT 0, time_sec INT NOT NULL DEFAULT 0, sections JSONB, topics JSONB, is_test BOOLEAN NOT NULL DEFAULT false, taken_at TIMESTAMPTZ NOT NULL DEFAULT now(), created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE UNIQUE INDEX IF NOT EXISTS mock_attempts_owner_client_uq ON mock_attempts (owner_key, client_id);
CREATE INDEX IF NOT EXISTS mock_attempts_exam_idx ON mock_attempts (exam_id);
CREATE INDEX IF NOT EXISTS mock_attempts_user_idx ON mock_attempts (user_id);
CREATE INDEX IF NOT EXISTS mock_attempts_guest_idx ON mock_attempts (guest_id);
CREATE TABLE IF NOT EXISTS question_responses (attempt_id TEXT NOT NULL REFERENCES mock_attempts(id) ON DELETE CASCADE, question_id TEXT NOT NULL, subject TEXT, topic TEXT, chosen INT, is_correct BOOLEAN, status TEXT NOT NULL, time_sec INT NOT NULL DEFAULT 0, PRIMARY KEY (attempt_id, question_id));
CREATE INDEX IF NOT EXISTS question_responses_q_idx ON question_responses (question_id);
CREATE TABLE IF NOT EXISTS flashcards (id TEXT PRIMARY KEY, owner_key TEXT NOT NULL, user_id TEXT, subject TEXT, topic TEXT NOT NULL, front TEXT NOT NULL, back TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'formula', source TEXT NOT NULL DEFAULT 'ai', ease DOUBLE PRECISION NOT NULL DEFAULT 2.5, interval_days DOUBLE PRECISION NOT NULL DEFAULT 0, reps INT NOT NULL DEFAULT 0, lapses INT NOT NULL DEFAULT 0, due_at TIMESTAMPTZ NOT NULL DEFAULT now(), created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS flashcards_owner_due_idx ON flashcards (owner_key, due_at);
CREATE TABLE IF NOT EXISTS flashcard_reviews (id BIGSERIAL PRIMARY KEY, card_id TEXT NOT NULL REFERENCES flashcards(id) ON DELETE CASCADE, owner_key TEXT NOT NULL, grade TEXT NOT NULL, ease_after DOUBLE PRECISION NOT NULL, interval_after DOUBLE PRECISION NOT NULL, reviewed_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS bookmarks (user_id TEXT NOT NULL, question_id TEXT NOT NULL, payload JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (user_id, question_id));
CREATE TABLE IF NOT EXISTS ai_explanation_cache (cache_key TEXT PRIMARY KEY, question_id TEXT, language TEXT NOT NULL, mode TEXT NOT NULL, response JSONB NOT NULL, hits INT NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS ai_usage_daily (who TEXT NOT NULL, day DATE NOT NULL, calls INT NOT NULL DEFAULT 0, PRIMARY KEY (who, day));
CREATE TABLE IF NOT EXISTS study_streaks (owner_key TEXT NOT NULL, day DATE NOT NULL, activities INT NOT NULL DEFAULT 1, PRIMARY KEY (owner_key, day));`;

// ---------------- small helpers ----------------
const coreSha = (s: string) => createHash('sha256').update(s).digest('hex');
const coreClean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max) : '');
const coreNum = (v: unknown, lo: number, hi: number, d = 0) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d; };
const coreInt = (v: unknown, lo: number, hi: number, d = 0) => Math.round(coreNum(v, lo, hi, d));
const CORE_ID = /^[A-Za-z0-9_.:-]{3,80}$/;
const CORE_GUEST = /^[A-Za-z0-9_-]{6,40}$/;
export const CORE_LANGS: Record<string, string> = { en: 'English', te: 'Telugu (తెలుగు script)', hi: 'Hindi (हिन्दी Devanagari script)' };
const coreLang = (v: unknown) => (typeof v === 'string' && CORE_LANGS[v] ? v : 'en');
const coreDay = (d = new Date()) => new Date(d.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10); // IST calendar day
const coreIp = (req: Request) => (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0].trim() || req.socket.remoteAddress || 'x';
const coreWrap = (fn: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next); };
const coreIsTestEmail = (e: string) => /@(prepnova\.test|example\.com)$/i.test(e);
const coreShortName = (n: string) => { const p = n.trim().split(/\s+/); return p.length > 1 ? `${p[0]} ${p[p.length - 1][0].toUpperCase()}.` : p[0]; };

// ---------------- JWT (HS256) ----------------
const b64u = (b: Buffer | string) => Buffer.from(b).toString('base64url');
export function coreSignJwt(payload: Record<string, unknown>, secret: string, ttlSec = 30 * 86400) {
  const now = Math.floor(Date.now() / 1000);
  const h = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' })); const p = b64u(JSON.stringify({ ...payload, iat: now, exp: now + ttlSec }));
  return `${h}.${p}.${b64u(createHmac('sha256', secret).update(`${h}.${p}`).digest())}`;
}
export function coreVerifyJwt(token: string, secret: string): Record<string, any> | null {
  const parts = token.split('.'); if (parts.length !== 3) return null;
  const sig = createHmac('sha256', secret).update(`${parts[0]}.${parts[1]}`).digest(); const given = Buffer.from(parts[2], 'base64url');
  if (given.length !== sig.length || !timingSafeEqual(given, sig)) return null;
  try { const p = JSON.parse(Buffer.from(parts[1], 'base64url').toString()); if (typeof p.exp !== 'number' || p.exp < Date.now() / 1000) return null; return p; } catch { return null; }
}

// ---------------- SM-2 ----------------
export type CoreGrade = 'again' | 'hard' | 'good' | 'easy';
export function sm2Next(card: { ease: number; interval_days: number; reps: number; lapses: number }, grade: CoreGrade) {
  const q = { again: 1, hard: 3, good: 4, easy: 5 }[grade];
  let { ease, interval_days: iv, reps, lapses } = card;
  ease = Math.max(1.3, Math.round((ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))) * 100) / 100);
  if (q < 3) { reps = 0; lapses += 1; iv = 10 / 1440; } // relearn in 10 minutes
  else {
    reps += 1;
    if (reps === 1) iv = grade === 'easy' ? 4 : 1;
    else if (reps === 2) iv = grade === 'hard' ? 3 : grade === 'easy' ? 8 : 6;
    else iv = Math.max(1, iv) * (grade === 'hard' ? 1.2 : ease) * (grade === 'easy' ? 1.3 : 1);
    iv = Math.min(365, Math.round(iv * 10) / 10);
  }
  return { ease, interval_days: iv, reps, lapses, due_at: new Date(Date.now() + iv * 86400_000) };
}

// ---------------- Gemini ----------------
export class CoreAIError extends Error { constructor(msg: string, public status = 502, public code = 'ai_error') { super(msg); } }
export interface CoreGemini { (opts: { system: string; parts: any[]; temperature?: number; maxTokens?: number }): Promise<any> }
export function coreMakeGemini(key: string | undefined, model: string, fallbacks: string[] = ['gemini-3.1-flash-lite', 'gemini-2.5-flash-lite']): CoreGemini {
  const chain = [model, model, ...fallbacks.filter((m) => m && m !== model)]; // primary twice (retry), then lighter fallbacks
  return async ({ system, parts, temperature = 0.4, maxTokens = 4096 }) => {
    if (!key) throw new CoreAIError('The AI tutor is being set up — the server AI key is not configured yet. Please try again later.', 503, 'ai_not_configured');
    let last: CoreAIError = new CoreAIError('Could not reach the AI service.', 504);
    for (let i = 0; i < chain.length; i++) {
      if (i) await new Promise((r) => setTimeout(r, 700 * i));
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 45_000);
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chain[i])}:generateContent`, {
          method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts }], generationConfig: { temperature, maxOutputTokens: maxTokens, responseMimeType: 'application/json' } }),
        });
        if (!r.ok) {
          console.error('gemini error', chain[i], r.status, (await r.text()).slice(0, 200));
          last = r.status === 429 ? new CoreAIError('The AI tutor is busy right now. Please try again in a minute.', 429, 'ai_busy') : new CoreAIError(`AI service error (${r.status}). Please try again.`, 502);
          if ([429, 500, 502, 503, 504].includes(r.status)) continue; (last as any).fatal = true; throw last;
        }
        const j: any = await r.json();
        const text = (j.candidates?.[0]?.content?.parts || []).map((p: any) => (p.thought ? '' : p.text || '')).join('');
        try { return coreExtractJson(text); } catch (e) { last = e as CoreAIError; continue; }
      } catch (e) {
        if (e instanceof CoreAIError) { if ((e as any).fatal) throw e; last = e; continue; }
        last = new CoreAIError((e as Error).name === 'AbortError' ? 'The AI took too long. Please try again.' : 'Could not reach the AI service.', 504);
      } finally { clearTimeout(t); }
    }
    throw last;
  };
}
export function coreExtractJson(text: string): any {
  const s = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  try { return JSON.parse(s); } catch { /* fallthrough */ }
  const a = s.indexOf('{'), b = s.lastIndexOf('}'); if (a >= 0 && b > a) { try { return JSON.parse(s.slice(a, b + 1)); } catch { /* ignore */ } }
  throw new CoreAIError('The AI returned an unreadable answer. Please try again.', 502, 'ai_bad_output');
}
const langRule = (lang: string) => lang === 'en' ? 'Write in simple English.' : `Write every explanation string in ${CORE_LANGS[lang]} using its native script — NOT Roman/Latin transliteration (no Hinglish/Tenglish). Keep numbers, formulas, units, option letters and proper nouns as they are. Use simple everyday words a village student understands.`;

/** Normalise an AI-generated MCQ into PrepNova's question format (returns null if invalid). */
export function coreToQ(x: any, fallback: { subject: string; topic: string }, salt: string): any | null {
  const q = coreClean(x?.q ?? x?.question, 1500); const opts = Array.isArray(x?.opts ?? x?.options) ? (x.opts ?? x.options).map((o: unknown) => coreClean(String(o ?? ''), 300).replace(/^\(?[A-Ea-e][).:]\s*/, '')) : [];
  let ans = x?.ans ?? x?.answer; if (typeof ans === 'string' && /^[A-Ea-e]$/.test(ans.trim())) ans = ans.trim().toUpperCase().charCodeAt(0) - 65; ans = Number(ans);
  if (!q || opts.length < 4 || opts.length > 5 || opts.some((o: string) => !o) || new Set(opts.map((o: string) => o.toLowerCase())).size !== opts.length || !Number.isInteger(ans) || ans < 0 || ans >= opts.length) return null;
  const exp = (Array.isArray(x?.exp) ? x.exp : [x?.exp ?? x?.explanation ?? '']).map((s: unknown) => coreClean(String(s ?? ''), 600)).filter(Boolean).slice(0, 8);
  const topic = coreClean(x?.topic, 80) || fallback.topic;
  return { id: 'ai-' + coreSha(salt + q + opts.join('|')).slice(0, 14), subject: coreClean(x?.subject, 40) || fallback.subject || 'ai', topic, sub: coreClean(x?.sub, 80) || topic, d: [1, 2, 3].includes(Number(x?.d)) ? Number(x.d) : 2, q, opts, ans, exp: exp.length ? exp : ['See the correct option.'], tip: coreClean(x?.tip ?? x?.shortcut, 400) || undefined, trap: coreClean(x?.trap, 300) || undefined, src: 'ai' };
}

// ---------------- mount ----------------
export interface CoreOpts { jwtSecret?: string; adminKey?: string; geminiKey?: string; geminiModel?: string; geminiFallbacks?: string[]; gemini?: CoreGemini; userDailyAI?: number; guestDailyAI?: number; globalDailyAI?: number }

export let coreTokenUser: (req: Request) => Promise<boolean> = async () => false;
export function mountCore(app: Express, db: Db, o: CoreOpts = {}) {
  const secret = o.jwtSecret || ''; if (!secret) console.warn('JWT_SECRET is not set — /api/auth is disabled');
  const model = o.geminiModel || 'gemini-3.5-flash-lite';
  const gemini = o.gemini || coreMakeGemini(o.geminiKey, model, o.geminiFallbacks);
  const aiOn = !!(o.gemini || o.geminiKey);
  const userCap = o.userDailyAI ?? 20, guestCap = o.guestDailyAI ?? 5, globalCap = o.globalDailyAI ?? 5000;
  const authLimit = rateLimit(12), writeLimit = rateLimit(90), readLimit = rateLimit(240), aiLimit = rateLimit(15);
  coreTokenUser = async (req) => !!(await tokenUser(req));
  const isAdmin = (req: Request) => { const k = String(req.headers['x-admin-key'] || ''); if (!o.adminKey || !k) return false; const a = Buffer.from(coreSha(k)), b = Buffer.from(coreSha(o.adminKey)); return timingSafeEqual(a, b); };

  // ---- identity ----
  interface Who { uid?: string; gid?: string; key: string; user?: any }
  const aiGate = (): never => { const e = new Bad('Please create a free account or log in to use AI features.'); (e as any).status = 401; throw e; };
  /** Bearer JWT → user id, or null. */
  async function tokenUser(req: Request): Promise<string | null> {
    const h = String(req.headers.authorization || ''); const tok = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
    const p = tok && secret ? coreVerifyJwt(tok, secret) : null; if (!p?.sub) return null;
    return (await db.query('SELECT id FROM users WHERE id = $1', [p.sub])).rows[0]?.id ?? null;
  }
  async function who(req: Request, opt: { required?: boolean } = {}): Promise<Who> {
    const h = String(req.headers.authorization || ''); const tok = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
    const gidRaw = String(req.headers['x-guest-id'] || (req.body && typeof req.body === 'object' ? req.body.guest_id || '' : '')); const gid = CORE_GUEST.test(gidRaw) ? gidRaw : undefined;
    if (tok && secret) {
      const p = coreVerifyJwt(tok, secret);
      if (p?.sub) { const u = (await db.query('SELECT id, email, name, target_exam, language, is_test, created_at FROM users WHERE id = $1', [p.sub])).rows[0]; if (u) return { uid: u.id, gid, key: 'u:' + u.id, user: u }; }
      if (/^\/api\/ai\/(explain|mistake-coach|doubt-solver|flashcards)$/.test(req.path || '')) return aiGate();
      const e = new Bad('Your session has expired. Please log in again.'); (e as any).status = 401; throw e;
    }
    if (/^\/api\/ai\/(explain|mistake-coach|doubt-solver|flashcards)$/.test(req.path || '')) return aiGate();
    if (opt.required) { const e = new Bad('Please log in first.'); (e as any).status = 401; throw e; }
    if (!gid) throw new Bad('Missing guest id');
    return { gid, key: 'g:' + gid };
  }
  const publicUser = (u: any) => ({ id: u.id, email: u.email, name: u.name, target_exam: u.target_exam || null, language: u.language || 'en', created_at: new Date(u.created_at).toISOString() });
  const touchStreak = (key: string) => db.query('INSERT INTO study_streaks (owner_key, day, activities) VALUES ($1, $2, 1) ON CONFLICT (owner_key, day) DO UPDATE SET activities = study_streaks.activities + 1', [key, coreDay()]);

  /** Move a guest's attempts, flashcards and streak days to the user's account. */
  async function migrateGuest(uid: string, gid?: string) {
    if (!gid) return { attempts: 0, flashcards: 0 };
    const uk = 'u:' + uid, gk = 'g:' + gid;
    await db.query('DELETE FROM mock_attempts WHERE owner_key = $1 AND client_id IN (SELECT client_id FROM mock_attempts WHERE owner_key = $2)', [gk, uk]);
    const a = (await db.query('UPDATE mock_attempts SET owner_key = $1, user_id = $2, is_test = is_test OR coalesce((SELECT is_test FROM users WHERE id = $2), false) WHERE owner_key = $3 RETURNING id', [uk, uid, gk])).rows.length;
    const f = (await db.query('UPDATE flashcards SET owner_key = $1, user_id = $2 WHERE owner_key = $3 RETURNING id', [uk, uid, gk])).rows.length;
    await db.query('UPDATE flashcard_reviews SET owner_key = $1 WHERE owner_key = $2', [uk, gk]);
    await db.query('INSERT INTO study_streaks (owner_key, day, activities) SELECT $1, day, activities FROM study_streaks WHERE owner_key = $2 ON CONFLICT (owner_key, day) DO UPDATE SET activities = study_streaks.activities + EXCLUDED.activities', [uk, gk]);
    await db.query('DELETE FROM study_streaks WHERE owner_key = $1', [gk]);
    return { attempts: a, flashcards: f };
  }

  // ---- health ----
  app.get('/api/health', coreWrap(async (_q, res) => {
    let dbOk = true; try { await db.query('SELECT 1'); } catch { dbOk = false; }
    res.status(dbOk ? 200 : 503).json({ ok: dbOk, db: dbOk, auth: !!secret, ai: aiOn, model, version: '2.0.0', time: new Date().toISOString() });
  }));

  // ---- auth ----
  app.post('/api/auth/signup', authLimit, coreWrap(async (req, res) => {
    if (!secret) throw new Bad('Accounts are not configured on the server.');
    const b = req.body || {}; const email = coreClean(b.email, 120).toLowerCase(); const name = coreClean(b.name, 60); const pw = typeof b.password === 'string' ? b.password : '';
    if (!name) throw new Bad('Please enter your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Bad('Please enter a valid email.');
    if (pw.length < 6 || pw.length > 128) throw new Bad('Password must be 6–128 characters.');
    if ((await db.query('SELECT 1 FROM users WHERE lower(email) = $1', [email])).rows.length) { res.status(409).json({ error: 'An account with this email already exists. Please log in.' }); return; }
    const id = randomUUID(); const hash = await bcrypt.hash(pw, 10);
    const target = coreClean(b.target_exam, 80) || null; const lang = coreLang(b.language);
    await db.query('INSERT INTO users (id, email, name, pw_hash, target_exam, language, is_test, last_login) VALUES ($1,$2,$3,$4,$5,$6,$7, now())', [id, email, name, hash, target, lang, coreIsTestEmail(email)]);
    const gid = CORE_GUEST.test(String(b.guest_id || '')) ? String(b.guest_id) : undefined; const migrated = await migrateGuest(id, gid);
    const u = (await db.query('SELECT * FROM users WHERE id = $1', [id])).rows[0];
    res.status(201).json({ token: coreSignJwt({ sub: id }, secret), user: publicUser(u), migrated });
  }));
  app.post('/api/auth/login', authLimit, coreWrap(async (req, res) => {
    if (!secret) throw new Bad('Accounts are not configured on the server.');
    const b = req.body || {}; const email = coreClean(b.email, 120).toLowerCase(); const pw = typeof b.password === 'string' ? b.password : '';
    const u = (await db.query('SELECT * FROM users WHERE lower(email) = $1', [email])).rows[0];
    if (!u || !(await bcrypt.compare(pw, u.pw_hash))) { res.status(401).json({ error: 'Email or password is incorrect.' }); return; }
    await db.query('UPDATE users SET last_login = now() WHERE id = $1', [u.id]);
    const gid = CORE_GUEST.test(String(b.guest_id || '')) ? String(b.guest_id) : undefined; const migrated = await migrateGuest(u.id, gid);
    res.json({ token: coreSignJwt({ sub: u.id }, secret), user: publicUser(u), migrated });
  }));
  app.get('/api/auth/me', readLimit, coreWrap(async (req, res) => { const w = await who(req, { required: true }); res.json({ user: publicUser(w.user) }); }));
  const updateProfile = coreWrap(async (req, res) => {
    const w = await who(req, { required: true }); const b = req.body || {};
    const name = b.name !== undefined ? coreClean(b.name, 60) : w.user.name; if (!name) throw new Bad('Name cannot be empty.');
    const target = b.target_exam !== undefined ? coreClean(b.target_exam, 80) || null : w.user.target_exam; const lang = b.language !== undefined ? coreLang(b.language) : w.user.language;
    await db.query('UPDATE users SET name = $1, target_exam = $2, language = $3 WHERE id = $4', [name, target, lang, w.uid]);
    res.json({ user: publicUser({ ...w.user, name, target_exam: target, language: lang }) });
  });
  app.post('/api/me', writeLimit, updateProfile); app.patch('/api/me', writeLimit, updateProfile);

  // ---- attempts ----
  const parseAttempt = (a: any) => {
    const client = coreClean(a?.client_id ?? a?.id, 80); if (!CORE_ID.test(client)) throw new Bad('attempt id is invalid');
    const max = coreNum(a?.max, 0, 10000); const score = coreNum(a?.score, -max, max);
    const sections = Array.isArray(a?.sections) ? a.sections.slice(0, 20).map((s: any) => ({ name: coreClean(s?.name, 80), total: coreInt(s?.total, 0, 1000), attempted: coreInt(s?.attempted, 0, 1000), correct: coreInt(s?.correct, 0, 1000), wrong: coreInt(s?.wrong, 0, 1000), score: coreNum(s?.score, -10000, 10000), max: coreNum(s?.max, 0, 10000), timeSec: coreInt(s?.timeSec ?? s?.time_sec, 0, 36000) })) : [];
    const topics = Array.isArray(a?.topics) ? a.topics.slice(0, 120).map((t: any) => ({ subject: coreClean(t?.subject, 40), topic: coreClean(t?.topic, 80), total: coreInt(t?.total, 0, 1000), attempted: coreInt(t?.attempted, 0, 1000), correct: coreInt(t?.correct, 0, 1000), wrong: coreInt(t?.wrong, 0, 1000), timeSec: coreInt(t?.timeSec ?? t?.time_sec, 0, 36000) })).filter((t: any) => t.topic) : [];
    const at = a?.at && !Number.isNaN(Date.parse(a.at)) ? new Date(Math.min(Date.parse(a.at), Date.now())) : new Date();
    return { client, exam_id: coreClean(a?.exam_id ?? a?.examId, 60) || null, title: coreClean(a?.title, 160) || null, kind: coreClean(a?.kind, 20) || null, level: coreClean(a?.level, 20) || null, total: coreInt(a?.total, 0, 1000), attempted: coreInt(a?.attempted, 0, 1000), correct: coreInt(a?.correct, 0, 1000), wrong: coreInt(a?.wrong, 0, 1000), skipped: coreInt(a?.skipped, 0, 1000), score, max, pct: max > 0 ? Math.round((Math.max(0, score) / max) * 10000) / 100 : 0, accuracy: coreNum(a?.accuracy, 0, 100), time_sec: coreInt(a?.time_sec ?? a?.timeSec, 0, 6 * 3600), sections, topics, at };
  };
  async function saveAttempt(w: Who, raw: any, responses?: any[]) {
    const a = parseAttempt(raw); const isTest = !!w.user?.is_test || /^(e2e|test)/i.test(w.gid || '');
    const id = 'att_' + coreSha(w.key + '|' + a.client).slice(0, 24);
    await db.query(`INSERT INTO mock_attempts (id, owner_key, user_id, guest_id, client_id, exam_id, title, kind, level, total, attempted, correct, wrong, skipped, score, max, pct, accuracy, time_sec, sections, topics, is_test, taken_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23)
      ON CONFLICT (owner_key, client_id) DO UPDATE SET total = EXCLUDED.total, attempted = EXCLUDED.attempted, correct = EXCLUDED.correct, wrong = EXCLUDED.wrong, skipped = EXCLUDED.skipped, score = EXCLUDED.score, max = EXCLUDED.max, pct = EXCLUDED.pct, accuracy = EXCLUDED.accuracy, time_sec = EXCLUDED.time_sec, sections = EXCLUDED.sections, topics = EXCLUDED.topics`,
      [id, w.key, w.uid || null, w.gid || null, a.client, a.exam_id, a.title, a.kind, a.level, a.total, a.attempted, a.correct, a.wrong, a.skipped, a.score, a.max, a.pct, a.accuracy, a.time_sec, JSON.stringify(a.sections), JSON.stringify(a.topics), isTest, a.at.toISOString()]);
    if (Array.isArray(responses) && responses.length) {
      for (const r of responses.slice(0, 250)) {
        const qid = coreClean(r?.question_id ?? r?.id, 80); if (!qid) continue; const chosen = r?.chosen == null ? null : coreInt(r.chosen, 0, 9);
        const status = chosen == null ? 'skipped' : r?.correct ? 'correct' : 'wrong';
        await db.query('INSERT INTO question_responses (attempt_id, question_id, subject, topic, chosen, is_correct, status, time_sec) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (attempt_id, question_id) DO UPDATE SET chosen = EXCLUDED.chosen, is_correct = EXCLUDED.is_correct, status = EXCLUDED.status, time_sec = EXCLUDED.time_sec', [id, qid, coreClean(r?.subject, 40) || null, coreClean(r?.topic, 80) || null, chosen, status === 'correct', status, coreInt(r?.time_sec ?? r?.timeSec, 0, 3600)]);
      }
    }
    await db.query('INSERT INTO study_streaks (owner_key, day, activities) VALUES ($1, $2, 1) ON CONFLICT (owner_key, day) DO NOTHING', [w.key, coreDay(a.at)]);
    return { id, ...a };
  }
  app.post('/api/attempts', writeLimit, coreWrap(async (req, res) => {
    const w = await who(req); const b = req.body || {}; const s = await saveAttempt(w, b.attempt ?? b, b.responses);
    const stats = s.exam_id ? await percentileFor(s.exam_id, s.pct, s.level, isAdmin(req)) : null;
    res.status(201).json({ id: s.id, client_id: s.client, pct: s.pct, stats });
  }));
  app.post('/api/attempts/bulk', writeLimit, coreWrap(async (req, res) => {
    const w = await who(req); const list = Array.isArray(req.body?.attempts) ? req.body.attempts.slice(0, 100) : []; let saved = 0, failed = 0;
    for (const a of list) { try { await saveAttempt(w, a); saved++; } catch { failed++; } }
    res.json({ saved, failed });
  }));
  app.get('/api/attempts', readLimit, coreWrap(async (req, res) => {
    const w = await who(req); const lim = coreInt(req.query.limit, 1, 500, 200);
    const rows = (await db.query('SELECT client_id, exam_id, title, kind, level, total, attempted, correct, wrong, skipped, score, max, pct, accuracy, time_sec, sections, topics, taken_at FROM mock_attempts WHERE owner_key = $1 ORDER BY taken_at DESC LIMIT $2', [w.key, lim])).rows;
    res.json({ attempts: rows.map((r: any) => ({ ...r, score: Number(r.score), max: Number(r.max), pct: Number(r.pct), accuracy: Number(r.accuracy), taken_at: new Date(r.taken_at).toISOString() })) });
  }));

  // ---- live percentile / leaderboard (real stored attempts only; test accounts excluded unless admin) ----
  async function percentileFor(exam: string, pct: number, level?: string | null, admin = false) {
    const lv = level || null; const t = admin ? '' : ' AND NOT is_test';
    const r = (await db.query(`SELECT count(*)::int n, count(DISTINCT owner_key)::int people, count(*) FILTER (WHERE pct < $2)::int below, count(*) FILTER (WHERE pct = $2)::int eq, coalesce(avg(pct), 0)::float avg, coalesce(max(pct), 0)::float top FROM mock_attempts WHERE exam_id = $1 AND attempted > 0 AND ($3::text IS NULL OR level = $3)${t}`, [exam, pct, lv])).rows[0];
    const n = Number(r.n);
    return { exam_id: exam, level: lv, attempts: n, participants: Number(r.people), percentile: n ? Math.round(((Number(r.below) + Number(r.eq) / 2) / n) * 1000) / 10 : null, rank: n ? n - Number(r.below) - Number(r.eq) + 1 : null, average_pct: n ? Math.round(Number(r.avg) * 10) / 10 : null, top_pct: n ? Math.round(Number(r.top) * 10) / 10 : null };
  }
  app.get('/api/stats/percentile', readLimit, coreWrap(async (req, res) => {
    const exam = coreClean(req.query.exam, 60); if (!exam) throw new Bad('exam is required');
    res.json(await percentileFor(exam, coreNum(req.query.pct, 0, 100), coreClean(req.query.level, 20) || null, isAdmin(req)));
  }));
  app.get('/api/stats/leaderboard', readLimit, coreWrap(async (req, res) => {
    const exam = coreClean(req.query.exam, 60); if (!exam) throw new Bad('exam is required'); const admin = isAdmin(req);
    let me: string | null = null; try { const w = await who(req); me = w.uid || null; } catch { /* anonymous */ }
    const rows = (await db.query(`SELECT u.id, u.name, b.pct, b.attempts, b.time_sec FROM (SELECT DISTINCT ON (user_id) user_id, pct, time_sec, count(*) OVER (PARTITION BY user_id) attempts FROM mock_attempts WHERE exam_id = $1 AND user_id IS NOT NULL AND attempted > 0${admin ? '' : ' AND NOT is_test'} ORDER BY user_id, pct DESC, time_sec ASC) b JOIN users u ON u.id = b.user_id ORDER BY b.pct DESC, b.time_sec ASC LIMIT 20`, [exam])).rows;
    const tot = (await db.query(`SELECT count(DISTINCT owner_key)::int people, count(*)::int n FROM mock_attempts WHERE exam_id = $1 AND attempted > 0${admin ? '' : ' AND NOT is_test'}`, [exam])).rows[0];
    res.json({ exam_id: exam, participants: Number(tot.people), attempts: Number(tot.n), leaderboard: rows.map((r: any, i: number) => ({ rank: i + 1, name: coreShortName(r.name), best_pct: Number(r.pct), attempts: Number(r.attempts), you: r.id === me })) });
  }));
  app.get('/api/stats/overview', readLimit, coreWrap(async (req, res) => {
    const t = isAdmin(req) ? '' : ' WHERE NOT is_test';
    const r = (await db.query(`SELECT count(*)::int attempts, count(DISTINCT owner_key)::int learners, count(DISTINCT exam_id)::int exams FROM mock_attempts${t}`)).rows[0];
    const u = (await db.query(`SELECT count(*)::int n FROM users${isAdmin(req) ? '' : ' WHERE NOT is_test'}`)).rows[0];
    res.json({ attempts: Number(r.attempts), learners: Number(r.learners), exams: Number(r.exams), accounts: Number(u.n) });
  }));
  app.get('/api/stats/weak-topics', readLimit, coreWrap(async (req, res) => {
    const w = await who(req);
    const rows = (await db.query(`SELECT t->>'subject' subject, t->>'topic' topic, sum((t->>'attempted')::int)::int attempted, sum((t->>'correct')::int)::int correct, sum((t->>'wrong')::int)::int wrong, sum((t->>'total')::int)::int total, sum((t->>'timeSec')::int)::int time_sec, count(DISTINCT a.id)::int tests FROM mock_attempts a, jsonb_array_elements(coalesce(a.topics, '[]'::jsonb)) t WHERE a.owner_key = $1 GROUP BY 1, 2`, [w.key])).rows;
    const topics = rows.map((r: any) => ({ subject: r.subject, topic: r.topic, attempted: Number(r.attempted), correct: Number(r.correct), wrong: Number(r.wrong), skipped: Math.max(0, Number(r.total) - Number(r.attempted)), tests: Number(r.tests), accuracy: Number(r.attempted) ? Math.round((Number(r.correct) / Number(r.attempted)) * 1000) / 10 : 0, avg_time_sec: Number(r.attempted) ? Math.round(Number(r.time_sec) / Number(r.attempted)) : 0 }));
    const weak = topics.filter((t: any) => t.attempted >= 3).sort((a: any, b: any) => a.accuracy - b.accuracy || b.attempted - a.attempted).slice(0, 10);
    const sec = (await db.query(`SELECT s->>'name' name, sum((s->>'attempted')::int)::int attempted, sum((s->>'correct')::int)::int correct, sum((s->>'timeSec')::int)::int time_sec FROM mock_attempts a, jsonb_array_elements(coalesce(a.sections, '[]'::jsonb)) s WHERE a.owner_key = $1 GROUP BY 1`, [w.key])).rows.map((r: any) => ({ name: r.name, attempted: Number(r.attempted), accuracy: Number(r.attempted) ? Math.round((Number(r.correct) / Number(r.attempted)) * 1000) / 10 : 0, avg_time_sec: Number(r.attempted) ? Math.round(Number(r.time_sec) / Number(r.attempted)) : 0 }));
    res.json({ weak, topics, sections: sec });
  }));
  app.get('/api/streak', readLimit, coreWrap(async (req, res) => {
    const w = await who(req); const days = (await db.query('SELECT day::text d FROM study_streaks WHERE owner_key = $1 ORDER BY day', [w.key])).rows.map((r: any) => String(r.d).slice(0, 10));
    const set = new Set(days); let cur = 0; const d = new Date(Date.now() + 5.5 * 3600_000); const k = () => d.toISOString().slice(0, 10);
    if (!set.has(k())) d.setUTCDate(d.getUTCDate() - 1); while (set.has(k())) { cur++; d.setUTCDate(d.getUTCDate() - 1); }
    let best = 0, run = 0, prev = 0; for (const x of days) { const t = Date.parse(x); run = prev && t - prev === 864e5 ? run + 1 : 1; best = Math.max(best, run); prev = t; }
    res.json({ current: cur, best, active_days: days.length, last30: days.slice(-30) });
  }));

  // ---- bookmarks (signed-in) ----
  app.get('/api/bookmarks', readLimit, coreWrap(async (req, res) => { const w = await who(req, { required: true }); res.json({ bookmarks: (await db.query('SELECT question_id, payload, created_at FROM bookmarks WHERE user_id = $1 ORDER BY created_at DESC LIMIT 500', [w.uid])).rows }); }));
  app.post('/api/bookmarks', writeLimit, coreWrap(async (req, res) => {
    const w = await who(req, { required: true }); const qid = coreClean(req.body?.question_id, 80); if (!qid) throw new Bad('question_id is required');
    const payload = req.body?.payload && typeof req.body.payload === 'object' ? req.body.payload : {}; if (JSON.stringify(payload).length > 20000) throw new Bad('payload too large');
    if (req.body?.remove) await db.query('DELETE FROM bookmarks WHERE user_id = $1 AND question_id = $2', [w.uid, qid]);
    else await db.query('INSERT INTO bookmarks (user_id, question_id, payload) VALUES ($1,$2,$3) ON CONFLICT (user_id, question_id) DO UPDATE SET payload = EXCLUDED.payload', [w.uid, qid, JSON.stringify(payload)]);
    res.json({ ok: true });
  }));
  app.delete('/api/bookmarks/:qid', writeLimit, coreWrap(async (req, res) => { const w = await who(req, { required: true }); await db.query('DELETE FROM bookmarks WHERE user_id = $1 AND question_id = $2', [w.uid, String(req.params.qid).slice(0, 80)]); res.json({ ok: true }); }));

  // ---- flashcards (SM-2) ----
  const cardOut = (c: any) => ({ id: c.id, subject: c.subject, topic: c.topic, front: c.front, back: c.back, kind: c.kind, source: c.source, ease: Number(c.ease), interval_days: Number(c.interval_days), reps: Number(c.reps), lapses: Number(c.lapses), due_at: new Date(c.due_at).toISOString() });
  async function insertCards(w: Who, cards: { subject?: string; topic: string; front: string; back: string; kind?: string; source?: string }[]) {
    const out: any[] = [];
    for (const c of cards) {
      const dup = (await db.query('SELECT id FROM flashcards WHERE owner_key = $1 AND front = $2', [w.key, c.front])).rows[0]; if (dup) continue;
      const id = 'fc_' + randomBytes(9).toString('base64url');
      const r = (await db.query('INSERT INTO flashcards (id, owner_key, user_id, subject, topic, front, back, kind, source) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *', [id, w.key, w.uid || null, c.subject || null, c.topic, c.front, c.back, c.kind || 'formula', c.source || 'ai'])).rows[0]; out.push(cardOut(r));
    }
    return out;
  }
  app.get('/api/flashcards/due', readLimit, coreWrap(async (req, res) => {
    const w = await who(req); const lim = coreInt(req.query.limit, 1, 100, 20);
    const due = (await db.query('SELECT * FROM flashcards WHERE owner_key = $1 AND due_at <= now() ORDER BY due_at LIMIT $2', [w.key, lim])).rows.map(cardOut);
    const c = (await db.query("SELECT count(*)::int total, count(*) FILTER (WHERE due_at <= now())::int due, count(*) FILTER (WHERE reps = 0)::int fresh, count(*) FILTER (WHERE interval_days >= 21)::int mature FROM flashcards WHERE owner_key = $1", [w.key])).rows[0];
    const reviewed = (await db.query("SELECT count(*)::int n FROM flashcard_reviews WHERE owner_key = $1 AND reviewed_at > now() - interval '1 day'", [w.key])).rows[0];
    res.json({ cards: due, counts: { total: Number(c.total), due: Number(c.due), new: Number(c.fresh), mature: Number(c.mature), reviewed_24h: Number(reviewed.n) } });
  }));
  app.get('/api/flashcards', readLimit, coreWrap(async (req, res) => { const w = await who(req); res.json({ cards: (await db.query('SELECT * FROM flashcards WHERE owner_key = $1 ORDER BY created_at DESC LIMIT 500', [w.key])).rows.map(cardOut) }); }));
  app.post('/api/flashcards', writeLimit, coreWrap(async (req, res) => {
    const w = await who(req); const b = req.body || {}; const front = coreClean(b.front, 300), back = coreClean(b.back, 800), topic = coreClean(b.topic, 80) || 'General';
    if (!front || !back) throw new Bad('front and back are required');
    res.status(201).json({ cards: await insertCards(w, [{ subject: coreClean(b.subject, 40), topic, front, back, kind: coreClean(b.kind, 20) || 'note', source: 'manual' }]) });
  }));
  app.post('/api/flashcards/:id/review', writeLimit, coreWrap(async (req, res) => {
    const w = await who(req); const grade = String(req.body?.grade || '') as CoreGrade; if (!['again', 'hard', 'good', 'easy'].includes(grade)) throw new Bad('grade must be again, hard, good or easy');
    const c = (await db.query('SELECT * FROM flashcards WHERE id = $1 AND owner_key = $2', [String(req.params.id).slice(0, 40), w.key])).rows[0]; if (!c) { res.status(404).json({ error: 'Card not found' }); return; }
    const n = sm2Next({ ease: Number(c.ease), interval_days: Number(c.interval_days), reps: Number(c.reps), lapses: Number(c.lapses) }, grade);
    const r = (await db.query('UPDATE flashcards SET ease = $1, interval_days = $2, reps = $3, lapses = $4, due_at = $5 WHERE id = $6 RETURNING *', [n.ease, n.interval_days, n.reps, n.lapses, n.due_at.toISOString(), c.id])).rows[0];
    await db.query('INSERT INTO flashcard_reviews (card_id, owner_key, grade, ease_after, interval_after) VALUES ($1,$2,$3,$4,$5)', [c.id, w.key, grade, n.ease, n.interval_days]);
    await touchStreak(w.key);
    res.json({ card: cardOut(r) });
  }));

  // ---- AI: quota + cache ----
  async function spend(w: Who, req: Request) {
    const day = coreDay(); const k = w.uid ? 'u:' + w.uid : 'ip:' + coreSha(coreIp(req)).slice(0, 20); const cap = w.uid ? userCap : guestCap;
    const g = (await db.query('INSERT INTO ai_usage_daily (who, day, calls) VALUES ($1, $2, 1) ON CONFLICT (who, day) DO UPDATE SET calls = ai_usage_daily.calls + 1 WHERE ai_usage_daily.calls < $3 RETURNING calls', ['global', day, globalCap])).rows[0];
    if (!g) throw new CoreAIError('PrepNova has reached today\'s free AI limit. It resets at midnight (IST).', 429, 'quota_global');
    const r = (await db.query('INSERT INTO ai_usage_daily (who, day, calls) VALUES ($1, $2, 1) ON CONFLICT (who, day) DO UPDATE SET calls = ai_usage_daily.calls + 1 WHERE ai_usage_daily.calls < $3 RETURNING calls', [k, day, cap])).rows[0];
    if (!r) { await db.query('UPDATE ai_usage_daily SET calls = calls - 1 WHERE who = $1 AND day = $2', ['global', day]); throw new CoreAIError(w.uid ? `You have used all ${cap} AI helps for today. They reset at midnight (IST). Saved explanations still open for free.` : `Guests get ${cap} AI helps a day. Create a free account for ${userCap} a day.`, 429, 'quota'); }
    return { used: Number(r.calls), limit: cap, refund: async () => { await db.query('UPDATE ai_usage_daily SET calls = greatest(0, calls - 1) WHERE (who = $1 OR who = $2) AND day = $3', [k, 'global', day]); } };
  }
  async function quotaOf(w: Who, req: Request) { const k = w.uid ? 'u:' + w.uid : 'ip:' + coreSha(coreIp(req)).slice(0, 20); const r = (await db.query('SELECT calls FROM ai_usage_daily WHERE who = $1 AND day = $2', [k, coreDay()])).rows[0]; return { used: Number(r?.calls || 0), limit: w.uid ? userCap : guestCap }; }
  async function cached(key: string) { const r = (await db.query('UPDATE ai_explanation_cache SET hits = hits + 1 WHERE cache_key = $1 RETURNING response', [key])).rows[0]; return r ? r.response : null; }
  const store = (key: string, qid: string | null, lang: string, mode: string, resp: unknown) => db.query('INSERT INTO ai_explanation_cache (cache_key, question_id, language, mode, response) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (cache_key) DO NOTHING', [key, qid, lang, mode, JSON.stringify(resp)]);
  /** Shared flow: cache → quota → Gemini → validate → cache. */
  async function aiFlow(req: Request, res: Response, w: Who, opt: { key: string | null; qid?: string | null; lang: string; mode: string; run: () => Promise<any> }) {
    if (opt.key) { const hit = await cached(opt.key); if (hit) { res.json({ ...hit, cached: true, quota: await quotaOf(w, req) }); return; } }
    if (!aiOn) throw new CoreAIError('The AI tutor is being set up — the server AI key is not configured yet. Please try again later.', 503, 'ai_not_configured');
    const q = await spend(w, req); let out: any;
    try { out = await opt.run(); } catch (e) { await q.refund(); throw e; }
    if (opt.key) await store(opt.key, opt.qid ?? null, opt.lang, opt.mode, out);
    await touchStreak(w.key).catch(() => undefined);
    res.json({ ...out, cached: false, quota: { used: q.used, limit: q.limit } });
  }
  const qText = (q: any) => { const opts = Array.isArray(q?.opts ?? q?.options) ? (q.opts ?? q.options).slice(0, 6).map((o: unknown) => coreClean(String(o), 300)) : []; return { text: coreClean(q?.q ?? q?.question ?? q?.text, 2500), passage: coreClean(q?.passage, 3000), opts, ans: Number.isInteger(q?.ans) ? q.ans : Number.isInteger(q?.answer) ? q.answer : null, exp: Array.isArray(q?.exp) ? q.exp.slice(0, 8).map((s: unknown) => coreClean(String(s), 500)) : [], topic: coreClean(q?.topic, 80), subject: coreClean(q?.subject, 40) }; };
  const fmtQ = (t: ReturnType<typeof qText>) => (t.passage ? `Passage/data:\n${t.passage}\n\n` : '') + `Question: ${t.text}\n` + t.opts.map((o: string, i: number) => `${'ABCDE'[i]}) ${o}`).join('\n') + (t.ans != null && t.opts[t.ans] ? `\nCorrect answer: ${'ABCDE'[t.ans]}) ${t.opts[t.ans]}` : '') + (t.exp.length ? `\nReference solution: ${t.exp.join(' ')}` : '') + (t.topic ? `\nTopic: ${t.topic}` : '');
  const SYS = 'You are PrepNova\'s friendly expert tutor for Indian competitive exams (IBPS, SBI, RRB, SSC, state exams). Be accurate, exam-focused and simple. Output ONLY valid JSON.';

  app.get('/api/ai/status', readLimit, coreWrap(async (req, res) => { let q = { used: 0, limit: guestCap }; try { q = await quotaOf(await who(req), req); } catch { /* no id */ } res.json({ enabled: aiOn, model, quota: q, languages: Object.keys(CORE_LANGS) }); }));

  app.post('/api/ai/explain', aiLimit, coreWrap(async (req, res) => {
    const w = await who(req); const b = req.body || {}; const lang = coreLang(b.language); const mode = b.mode === 'simple' ? 'simple' : 'full';
    const t = qText(b.question ?? b); if (!t.text || t.opts.length < 2) throw new Bad('question text and options are required');
    const qid = coreClean(b.question_id ?? b.question?.id, 80) || null;
    const key = `explain:${qid || 'x'}:${lang}:${mode}:${coreSha(fmtQ(t)).slice(0, 16)}`;
    await aiFlow(req, res, w, { key, qid, lang, mode, run: async () => {
      const j = await gemini({ system: SYS, temperature: 0.3, parts: [{ text: `${fmtQ(t)}\n\nExplain this question for a student${mode === 'simple' ? ' who is a complete beginner (explain every term)' : ''}. ${langRule(lang)}\nReturn JSON exactly like: {"answer_letter":"B","shortcut_trick":"the fastest 30-second exam method in 2-4 short lines","step_by_step":["step 1","step 2","..."],"common_trap":"the most common mistake / trap option and why it is wrong","takeaway":"one-line rule or formula to remember"}\nIf a correct answer is given above, explain why it is correct; never contradict it.` }] });
      const steps = (Array.isArray(j.step_by_step) ? j.step_by_step : String(j.step_by_step || '').split(/\n+/)).map((s: unknown) => coreClean(String(s), 700)).filter(Boolean).slice(0, 12);
      const out = { answer_letter: coreClean(j.answer_letter, 2) || (t.ans != null ? 'ABCDE'[t.ans] : ''), shortcut_trick: coreClean(j.shortcut_trick, 1200), step_by_step: steps, common_trap: coreClean(j.common_trap, 800), takeaway: coreClean(j.takeaway, 400), language: lang, mode };
      if (!out.shortcut_trick && !steps.length) throw new CoreAIError('The AI returned an empty explanation. Please try again.', 502, 'ai_bad_output');
      return out;
    } });
  }));

  app.post('/api/ai/mistake-coach', aiLimit, coreWrap(async (req, res) => {
    const w = await who(req); const b = req.body || {}; const lang = coreLang(b.language); const count = coreInt(b.count, 5, 10, 8);
    const items = (Array.isArray(b.items) ? b.items : []).slice(0, 15).map((x: any) => ({ ...qText(x), chosen: x?.chosen == null ? null : coreInt(x.chosen, 0, 9), status: x?.status === 'skipped' || x?.chosen == null ? 'skipped' : 'wrong', time: coreInt(x?.time_sec ?? x?.timeSec, 0, 3600) })).filter((x: any) => x.text);
    if (!items.length) throw new Bad('Send the wrong or skipped questions in items[]');
    const avg = coreNum(b.avg_time_sec, 1, 3600, 0) || Math.max(1, items.reduce((a: number, x: any) => a + x.time, 0) / items.length);
    // Deterministic signals the model must respect.
    const signals = items.map((x: any, i: number) => { const ratio = x.time / avg; const hint = x.status === 'skipped' ? (x.time < 8 ? 'skipped without reading (time/strategy)' : 'skipped after trying (concept gap)') : ratio < 0.5 ? 'answered very fast and wrong (speed / careless)' : ratio > 1.6 ? 'spent long and still wrong (concept gap)' : 'normal time but wrong (calculation slip or partial concept)'; return `Q${i + 1} [${x.subject || ''}/${x.topic || 'general'}] ${x.status}, ${x.time}s (avg ${Math.round(avg)}s) → ${hint}\n${fmtQ(x)}${x.chosen != null && x.opts[x.chosen] ? `\nStudent chose: ${'ABCDE'[x.chosen]}) ${x.opts[x.chosen]}` : ''}`; }).join('\n\n');
    const optN = items.some((x: any) => x.opts.length === 5) ? 5 : 4;
    const key = `coach:${lang}:${count}:${coreSha(signals).slice(0, 24)}`;
    await aiFlow(req, res, w, { key, lang, mode: 'coach', run: async () => {
      const j = await gemini({ system: SYS, temperature: 0.5, maxTokens: 8192, parts: [{ text: `A student finished a mock test${b.exam ? ` (${coreClean(b.exam, 80)})` : ''}. Here are their wrong and skipped questions with timing signals:\n\n${signals}\n\nDiagnose the exact error patterns and build a recovery drill. ${langRule(lang)}\nReturn JSON: {"summary":"2-3 sentence honest diagnosis","patterns":[{"type":"speed|concept_gap|calculation_slip|careless|strategy","topic":"...","evidence":"which questions show it","fix":"concrete fix"}],"focus_topics":["..."],"drill":[{"subject":"...","topic":"...","q":"new question text","options":[${Array.from({ length: optN }, (_, i) => `"opt ${i + 1}"`).join(',')}],"answer":0,"exp":["step 1","step 2"],"tip":"shortcut","trap":"common trap"}]}\nThe drill must have exactly ${count} NEW questions (not copies) targeting the same weak concepts, exam difficulty, exactly ${optN} distinct options each, exactly one correct option, answer = 0-based index. Double-check every answer.` }] });
      const drill = (Array.isArray(j.drill) ? j.drill : []).map((x: any, i: number) => coreToQ(x, { subject: items[i % items.length].subject || 'ai', topic: items[i % items.length].topic || 'Recovery drill' }, 'coach')).filter(Boolean).slice(0, count);
      if (drill.length < 3) throw new CoreAIError('The AI could not build a reliable drill. Please try again.', 502, 'ai_bad_output');
      const types = ['speed', 'concept_gap', 'calculation_slip', 'careless', 'strategy'];
      return { summary: coreClean(j.summary, 900), patterns: (Array.isArray(j.patterns) ? j.patterns : []).slice(0, 6).map((p: any) => ({ type: types.includes(p?.type) ? p.type : 'concept_gap', topic: coreClean(p?.topic, 80), evidence: coreClean(p?.evidence, 400), fix: coreClean(p?.fix, 400) })), focus_topics: (Array.isArray(j.focus_topics) ? j.focus_topics : []).slice(0, 6).map((s: unknown) => coreClean(String(s), 80)).filter(Boolean), drill, language: lang };
    } });
  }));

  app.post('/api/ai/doubt-solver', aiLimit, coreWrap(async (req, res) => {
    const w = await who(req); const b = req.body || {}; const lang = coreLang(b.language); const text = coreClean(b.text, 4000);
    let img: { mime: string; data: string } | null = null;
    if (typeof b.image === 'string' && b.image) {
      const m = /^data:(image\/(?:png|jpe?g|webp|heic|heif));base64,(.+)$/i.exec(b.image); const mime = m ? m[1].toLowerCase() : coreClean(b.mime_type, 40) || 'image/jpeg'; const data = (m ? m[2] : b.image).replace(/\s+/g, '');
      if (!/^image\/(png|jpe?g|webp|heic|heif)$/.test(mime) || !/^[A-Za-z0-9+/=]+$/.test(data)) throw new Bad('Image must be a PNG, JPG or WEBP picture.');
      if (data.length > 5_600_000) throw new Bad('Image is too large (max about 4 MB).');
      img = { mime: mime === 'image/jpg' ? 'image/jpeg' : mime, data };
    }
    if (!text && !img) throw new Bad('Paste a question or attach a photo of it.');
    const key = `doubt:${lang}:${coreSha(text + '|' + (img ? coreSha(img.data) : '')).slice(0, 24)}`;
    await aiFlow(req, res, w, { key, lang, mode: 'doubt', run: async () => {
      const parts: any[] = []; if (img) parts.push({ inline_data: { mime_type: img.mime, data: img.data } });
      parts.push({ text: `${img ? 'The photo shows an exam question (read it carefully, including any table or figure).' : ''}${text ? `\nStudent's question/doubt:\n${text}` : ''}\n\nSolve it. ${langRule(lang)}\nReturn JSON: {"question_read":"the question as you understood it (original language)","answer":"final answer (with option letter if options exist)","shortcut_trick":"fastest exam method","step_by_step":["step 1","step 2"],"common_trap":"...","takeaway":"rule to remember","topic":"topic name","subject":"quant|reasoning|english|gk|computer|other","similar_questions":[{"q":"...","options":["...","...","...","..."],"answer":0,"exp":["..."],"tip":"..."}]}\nsimilar_questions must contain exactly 2 new practice MCQs on the same concept with 4 distinct options and one correct answer. If the image is not a question, say so in question_read and leave other fields short.` });
      const j = await gemini({ system: SYS, temperature: 0.3, maxTokens: 6000, parts });
      const topic = coreClean(j.topic, 80) || 'Doubt'; const subject = coreClean(j.subject, 40) || 'ai';
      return { question_read: coreClean(j.question_read, 2500), answer: coreClean(j.answer, 400), shortcut_trick: coreClean(j.shortcut_trick, 1200), step_by_step: (Array.isArray(j.step_by_step) ? j.step_by_step : [j.step_by_step]).map((s: unknown) => coreClean(String(s ?? ''), 700)).filter(Boolean).slice(0, 12), common_trap: coreClean(j.common_trap, 800), takeaway: coreClean(j.takeaway, 400), topic, subject, similar_questions: (Array.isArray(j.similar_questions) ? j.similar_questions : []).map((x: any) => coreToQ(x, { subject, topic }, 'doubt')).filter(Boolean).slice(0, 2), language: lang, used_image: !!img };
    } });
  }));

  app.post('/api/ai/flashcards', aiLimit, coreWrap(async (req, res) => {
    const w = await who(req); const b = req.body || {}; const lang = coreLang(b.language); const count = coreInt(b.count, 4, 12, 8);
    let topics: string[] = (Array.isArray(b.topics) ? b.topics : [b.topic]).map((s: unknown) => coreClean(String(s ?? ''), 80)).filter(Boolean).slice(0, 3);
    if (!topics.length) { // fall back to the learner's weakest stored topics
      const rows = (await db.query(`SELECT t->>'topic' topic, sum((t->>'attempted')::int) att, sum((t->>'correct')::int) cor FROM mock_attempts a, jsonb_array_elements(coalesce(a.topics, '[]'::jsonb)) t WHERE a.owner_key = $1 GROUP BY 1 HAVING sum((t->>'attempted')::int) >= 3 ORDER BY sum((t->>'correct')::int)::float / sum((t->>'attempted')::int) ASC LIMIT 3`, [w.key])).rows;
      topics = rows.map((r: any) => r.topic).filter(Boolean);
    }
    if (!topics.length) throw new Bad('Tell me a topic, or take a mock test first so I can find your weak topics.');
    const subject = coreClean(b.subject, 40) || null;
    const key = `cards:${lang}:${count}:${coreSha(topics.join('|').toLowerCase()).slice(0, 20)}`;
    // Cards are generated once per topic+language and then copied into each learner's personal SM-2 deck.
    const hit = await cached(key);
    const deliver = async (gen: any, wasCached: boolean, quota: any) => { const cards = await insertCards(w, gen.cards.map((c: any) => ({ ...c, subject: c.subject || subject || undefined, source: 'ai' }))); res.json({ topics, cards, added: cards.length, generated: gen.cards.length, cached: wasCached, quota }); };
    if (hit) { await deliver(hit, true, await quotaOf(w, req)); return; }
    if (!aiOn) throw new CoreAIError('The AI tutor is being set up — the server AI key is not configured yet. Please try again later.', 503, 'ai_not_configured');
    const q = await spend(w, req); let gen: any;
    try {
      const j = await gemini({ system: SYS, temperature: 0.4, parts: [{ text: `Create ${count} crisp revision flashcards for these exam topics: ${topics.join(', ')}. Mix formulas, 30-second shortcuts, key facts/GK and common traps. ${langRule(lang)}\nReturn JSON: {"cards":[{"topic":"...","kind":"formula|shortcut|fact|trap","front":"short question or prompt (max 140 chars)","back":"answer with a tiny example (max 350 chars)"}]}\nEvery fact must be correct and exam-relevant. No duplicates.` }] });
      const cards = (Array.isArray(j.cards) ? j.cards : []).map((c: any) => ({ topic: coreClean(c?.topic, 80) || topics[0], kind: ['formula', 'shortcut', 'fact', 'trap'].includes(c?.kind) ? c.kind : 'fact', front: coreClean(c?.front, 300), back: coreClean(c?.back, 800) })).filter((c: any) => c.front && c.back).slice(0, count);
      if (cards.length < 2) throw new CoreAIError('The AI returned too few cards. Please try again.', 502, 'ai_bad_output');
      gen = { cards };
    } catch (e) { await q.refund(); throw e; }
    await store(key, null, lang, 'cards', gen); await touchStreak(w.key).catch(() => undefined);
    await deliver(gen, false, { used: q.used, limit: q.limit });
  }));

  // AI errors → JSON
  app.use('/api', (e: any, _q: Request, res: Response, next: NextFunction) => { if (e instanceof CoreAIError) return res.status(e.status).json({ error: e.message, code: e.code }); if (e instanceof Bad && (e as any).status === 401) return res.status(401).json({ error: e.message, code: 'auth' }); next(e); });
}

// Legacy /ai/chat (Ask AI) also needs a signed-in account.

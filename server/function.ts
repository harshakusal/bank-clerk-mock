// GENERATED from src/app.ts + src/analytics.ts by make-function.mjs — edit those instead.
import express, { type Request, type Response, type NextFunction } from 'express@4';
import pg from 'pg@8';
import { randomBytes } from 'node:crypto';
import { createHash, timingSafeEqual, scryptSync, randomBytes } from 'node:crypto';

/** Minimal pool interface so tests can use an in-memory Postgres. */
interface Db { query: (text: string, params?: unknown[]) => Promise<{ rows: any[] }> }

const SCHEMA = `
CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  title TEXT NOT NULL,
  challenger TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS challenges_owner_idx ON challenges (owner);
CREATE TABLE IF NOT EXISTS results (
  challenge_id TEXT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  client TEXT NOT NULL,
  name TEXT NOT NULL,
  score DOUBLE PRECISION NOT NULL,
  max DOUBLE PRECISION NOT NULL,
  accuracy DOUBLE PRECISION NOT NULL,
  time_sec INTEGER NOT NULL,
  sections JSONB NOT NULL,
  is_owner BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (challenge_id, client)
);`;

// ---------- validation ----------
class Bad extends Error { status = 400; }
const str = (v: unknown, max: number, field: string, min = 1): string => { if (typeof v !== 'string') throw new Bad(`${field} must be text`); const s = v.replace(/[\u0000-\u001f\u007f]/g, '').trim(); if (s.length < min || s.length > max) throw new Bad(`${field} must be ${min}-${max} characters`); return s; };
const num = (v: unknown, lo: number, hi: number, field: string): number => { const n = Number(v); if (!Number.isFinite(n) || n < lo || n > hi) throw new Bad(`${field} out of range`); return Math.round(n * 100) / 100; };
const ID = /^[A-Za-z0-9_-]{6,40}$/;
const clientId = (v: unknown, field = 'client') => { const s = str(v, 40, field, 6); if (!ID.test(s)) throw new Bad(`${field} is invalid`); return s; };
interface ResultIn { name: string; score: number; max: number; accuracy: number; time: number; sections: { name: string; score: number; max: number }[] }
function parseResult(b: any): ResultIn {
  const max = num(b?.max, 0, 10000, 'max');
  const sections = Array.isArray(b?.sections) ? b.sections.slice(0, 20).map((s: any) => ({ name: str(s?.name, 80, 'section name'), score: num(s?.score, -10000, 10000, 'section score'), max: num(s?.max, 0, 10000, 'section max') })) : [];
  return { name: str(b?.name, 30, 'name'), score: num(b?.score, -max, max, 'score'), max, accuracy: num(b?.accuracy, 0, 100, 'accuracy'), time: Math.round(num(b?.time, 0, 6 * 3600, 'time')), sections };
}
const newId = () => randomBytes(9).toString('base64url'); // 12 chars

// ---------- tiny in-memory rate limiter (per IP, sliding minute) ----------
function rateLimit(limit: number) {
  const hits = new Map<string, number[]>();
  const prune = () => { const cut = Date.now() - 60_000; for (const [k, v] of hits) { const f = v.filter((t) => t > cut); if (f.length) hits.set(k, f); else hits.delete(k); } };
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0].trim() || req.socket.remoteAddress || 'x';
    if (hits.size > 5000) prune();
    const now = Date.now(); const arr = (hits.get(ip) || []).filter((t) => t > now - 60_000);
    if (arr.length >= limit) { res.setHeader('Retry-After', '60'); return res.status(429).json({ error: 'Too many requests. Try again in a minute.' }); }
    arr.push(now); hits.set(ip, arr); next();
  };
}

const ALLOWED = [/^https:\/\/harshakusal\.github\.io$/, /^http:\/\/localhost(:\d+)?$/, /^http:\/\/127\.0\.0\.1(:\d+)?$/];
const board = (rows: any[]) => rows.map((r) => ({ name: r.name, score: Number(r.score), max: Number(r.max), accuracy: Number(r.accuracy), time: Number(r.time_sec), sections: r.sections, owner: !!r.is_owner, at: new Date(r.created_at).toISOString() }))
  .sort((a, b) => b.score - a.score || b.accuracy - a.accuracy || a.time - b.time)
  .map((r, i) => ({ rank: i + 1, ...r }));

function makeApp(db: Db, opts: { adminKey?: string; aiEnv?: Record<string, string | undefined> } = {}) {
  const app = express();
  app.disable('x-powered-by'); app.set('trust proxy', true);
  app.use((req, res, next) => {
    const o = req.headers.origin; if (o && ALLOWED.some((r) => r.test(o))) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); }
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Key'); res.setHeader('Access-Control-Max-Age', '86400');
    res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') return res.sendStatus(204); next();
  });
  app.use(express.json({ limit: '200kb', type: ['application/json', 'text/plain'] }));
  const writes = rateLimit(30); const reads = rateLimit(180);

  app.get('/', (_q, res) => res.json({ name: 'prepnova-api', ok: true }));
  app.get('/health', async (_q, res) => { try { await db.query('SELECT 1'); res.json({ ok: true }); } catch { res.status(503).json({ ok: false }); } });

  /** Create a challenge. Body: { owner, title, challenger, payload, result? } */
  app.post('/challenges', writes, async (req, res, next) => {
    try {
      const b = req.body || {}; const owner = clientId(b.owner, 'owner'); const title = str(b.title, 120, 'title'); const challenger = str(b.challenger, 30, 'challenger');
      if (!b.payload || typeof b.payload !== 'object' || !b.payload.spec) throw new Bad('payload is required');
      if (JSON.stringify(b.payload).length > 150_000) throw new Bad('payload too large');
      const id = newId();
      await db.query('INSERT INTO challenges (id, owner, title, challenger, payload) VALUES ($1, $2, $3, $4, $5)', [id, owner, title, challenger, JSON.stringify(b.payload)]);
      if (b.result) { const r = parseResult({ ...b.result, name: challenger }); await db.query('INSERT INTO results (challenge_id, client, name, score, max, accuracy, time_sec, sections, is_owner) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true)', [id, owner, r.name, r.score, r.max, r.accuracy, r.time, JSON.stringify(r.sections)]); }
      res.status(201).json({ id });
    } catch (e) { next(e); }
  });

  /** Challenge config + leaderboard. */
  app.get('/challenges/:id', reads, async (req, res, next) => {
    try {
      const id = req.params.id; if (!ID.test(id)) throw new Bad('Invalid id');
      const c = (await db.query('SELECT id, title, challenger, payload, created_at FROM challenges WHERE id = $1', [id])).rows[0];
      if (!c) return res.status(404).json({ error: 'Challenge not found' });
      const rows = (await db.query('SELECT * FROM results WHERE challenge_id = $1', [id])).rows;
      res.json({ id: c.id, title: c.title, challenger: c.challenger, payload: typeof c.payload === 'string' ? JSON.parse(c.payload) : c.payload, createdAt: new Date(c.created_at).toISOString(), leaderboard: board(rows) });
    } catch (e) { next(e); }
  });

  /** Submit (or update) a friend's result. One row per browser (client) per challenge. */
  app.post('/challenges/:id/results', writes, async (req, res, next) => {
    try {
      const id = req.params.id; if (!ID.test(id)) throw new Bad('Invalid id');
      const client = clientId(req.body?.client); const r = parseResult(req.body);
      const c = (await db.query('SELECT owner FROM challenges WHERE id = $1', [id])).rows[0]; if (!c) return res.status(404).json({ error: 'Challenge not found' });
      const n = (await db.query('SELECT count(*)::int AS n FROM results WHERE challenge_id = $1', [id])).rows[0]?.n ?? 0;
      const exists = (await db.query('SELECT 1 FROM results WHERE challenge_id = $1 AND client = $2', [id, client])).rows.length > 0;
      if (!exists && n >= 500) throw new Bad('This challenge is full');
      if (exists) await db.query('UPDATE results SET name=$3, score=$4, max=$5, accuracy=$6, time_sec=$7, sections=$8, created_at=now() WHERE challenge_id=$1 AND client=$2', [id, client, r.name, r.score, r.max, r.accuracy, r.time, JSON.stringify(r.sections)]);
      else await db.query('INSERT INTO results (challenge_id, client, name, score, max, accuracy, time_sec, sections, is_owner) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)', [id, client, r.name, r.score, r.max, r.accuracy, r.time, JSON.stringify(r.sections), client === c.owner]);
      const rows = (await db.query('SELECT * FROM results WHERE challenge_id = $1', [id])).rows;
      res.status(201).json({ leaderboard: board(rows) });
    } catch (e) { next(e); }
  });

  /** Challenges created from one browser (anonymous random id), with leaderboards. */
  app.get('/owners/:owner/challenges', reads, async (req, res, next) => {
    try {
      const owner = clientId(req.params.owner, 'owner');
      const cs = (await db.query('SELECT id, title, challenger, created_at FROM challenges WHERE owner = $1 ORDER BY created_at DESC LIMIT 50', [owner])).rows;
      const out = [];
      for (const c of cs) { const rows = (await db.query('SELECT * FROM results WHERE challenge_id = $1', [c.id])).rows; out.push({ id: c.id, title: c.title, challenger: c.challenger, createdAt: new Date(c.created_at).toISOString(), leaderboard: board(rows) }); }
      res.json({ challenges: out });
    } catch (e) { next(e); }
  });

  mountAnalytics(app, db, opts);
  mountAIProxy(app, opts.aiEnv);

  app.use((_q, res) => res.status(404).json({ error: 'Not found' }));
  app.use((e: any, _q: Request, res: Response, _n: NextFunction) => {
    if (e instanceof Bad || e?.type === 'entity.parse.failed' || e?.type === 'entity.too.large') return res.status(e.status || 400).json({ error: e instanceof Bad ? e.message : 'Invalid request body' });
    console.error(e); res.status(500).json({ error: 'Server error' });
  });
  return app;
}

// Anonymous usage analytics + account/result sync + private admin API.
// Public endpoints (CORS-restricted, rate-limited): POST /a/collect, /a/user, /a/attempts. Admin endpoints need X-Admin-Key or the admin password.




const ANALYTICS_SCHEMA = `
CREATE TABLE IF NOT EXISTS an_visitors (vid TEXT PRIMARY KEY, first_seen TIMESTAMPTZ NOT NULL DEFAULT now(), last_seen TIMESTAMPTZ NOT NULL DEFAULT now(), sessions INT NOT NULL DEFAULT 0, country TEXT, device TEXT, browser TEXT, uid TEXT);
CREATE TABLE IF NOT EXISTS an_sessions (sid TEXT PRIMARY KEY, vid TEXT NOT NULL, uid TEXT, started TIMESTAMPTZ NOT NULL DEFAULT now(), last_seen TIMESTAMPTZ NOT NULL DEFAULT now(), active_sec INT NOT NULL DEFAULT 0, pages INT NOT NULL DEFAULT 0, is_new BOOLEAN NOT NULL DEFAULT false, device TEXT, browser TEXT, country TEXT, source TEXT, medium TEXT, campaign TEXT, referrer TEXT, pwa BOOLEAN NOT NULL DEFAULT false, entry TEXT);
CREATE INDEX IF NOT EXISTS an_sessions_started_idx ON an_sessions (started);
CREATE INDEX IF NOT EXISTS an_sessions_vid_idx ON an_sessions (vid);
CREATE INDEX IF NOT EXISTS an_sessions_uid_idx ON an_sessions (uid);
CREATE TABLE IF NOT EXISTS an_events (id BIGSERIAL PRIMARY KEY, ts TIMESTAMPTZ NOT NULL DEFAULT now(), vid TEXT NOT NULL, sid TEXT NOT NULL, type TEXT NOT NULL, route TEXT, name TEXT, props JSONB);
CREATE INDEX IF NOT EXISTS an_events_ts_idx ON an_events (ts);
CREATE INDEX IF NOT EXISTS an_events_sid_idx ON an_events (sid);
CREATE TABLE IF NOT EXISTS an_pagetime (sid TEXT NOT NULL, route TEXT NOT NULL, secs INT NOT NULL DEFAULT 0, views INT NOT NULL DEFAULT 0, PRIMARY KEY (sid, route));
CREATE TABLE IF NOT EXISTS an_users (uid TEXT PRIMARY KEY, vid TEXT, name TEXT NOT NULL, email TEXT NOT NULL, goal TEXT, signup_at TIMESTAMPTZ NOT NULL DEFAULT now(), last_seen TIMESTAMPTZ NOT NULL DEFAULT now(), logins INT NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS an_attempts (id TEXT NOT NULL, vid TEXT NOT NULL, uid TEXT, at TIMESTAMPTZ NOT NULL DEFAULT now(), kind TEXT, exam_id TEXT, title TEXT, level TEXT, total INT, attempted INT, correct INT, wrong INT, skipped INT, score DOUBLE PRECISION, max DOUBLE PRECISION, accuracy DOUBLE PRECISION, time_sec INT, passed BOOLEAN, challenge BOOLEAN NOT NULL DEFAULT false, sections JSONB, topics JSONB, PRIMARY KEY (id, vid));
CREATE INDEX IF NOT EXISTS an_attempts_at_idx ON an_attempts (at);
CREATE INDEX IF NOT EXISTS an_attempts_uid_idx ON an_attempts (uid);
CREATE INDEX IF NOT EXISTS an_attempts_exam_idx ON an_attempts (exam_id);
CREATE TABLE IF NOT EXISTS an_settings (k TEXT PRIMARY KEY, v TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now());`;

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max) : '');
const opt = (v: unknown, max: number) => clean(v, max) || null;
const NAME = /^[a-z0-9_]{1,40}$/;
const route = (v: unknown) => clean(v, 120).replace(/[?].*$/, '') || '/';
const ci = (n: unknown, lo: number, hi: number, d = 0) => { const x = Math.round(Number(n)); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d; };
const cf = (n: unknown, lo: number, hi: number, d = 0) => { const x = Number(n); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.round(x * 100) / 100)) : d; };
const props = (p: unknown) => { if (!p || typeof p !== 'object') return null; const o: Record<string, string | number | boolean> = {}; for (const [k, v] of Object.entries(p as object).slice(0, 8)) { if (!/^[a-z0-9_]{1,24}$/.test(k)) continue; if (typeof v === 'string') o[k] = clean(v, 80); else if (typeof v === 'number' || typeof v === 'boolean') o[k] = v; } return Object.keys(o).length ? o : null; };
const IST = `'Asia/Kolkata'`;
const SINCE = `((date_trunc('day', now() AT TIME ZONE ${IST}) - ($1::int - 1) * interval '1 day') AT TIME ZONE ${IST})`;
const sha = (s: string) => createHash('sha256').update(s).digest();
const csvCell = (v: unknown) => { let s = v == null ? '' : v instanceof Date ? v.toISOString() : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csv = (head: string[], rows: unknown[][]) => [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
const pct = (s: number, m: number) => (m > 0 ? Math.max(0, Math.min(100, (100 * s) / m)) : 0);


const hashPassword = (pw: string) => {
  const salt = randomBytes(16);
  const hash = scryptSync(pw, salt, 32, { N: 16384, r: 8, p: 1 }) as Buffer;
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
};
const verifyPassword = (pw: string, stored: string) => {
  try {
    const parts = stored.split('$');
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
    const salt = Buffer.from(parts[1], 'base64');
    const expected = Buffer.from(parts[2], 'base64');
    if (!salt.length || expected.length !== 32) return false;
    const actual = scryptSync(pw, salt, 32, { N: 16384, r: 8, p: 1 }) as Buffer;
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch { return false; }
};
const keyMatches = (given: string, expected?: string) => {
  if (!expected || !given) return false;
  const a = sha(given), b = sha(expected);
  return a.length === b.length && timingSafeEqual(a, b);
};

function mountAnalytics(app: Express, db: Db, opts: { adminKey?: string } = {}) {
  const collectLimit = rateLimit(600); const writeLimit = rateLimit(120); const adminLimit = rateLimit(90);
  const fails = new Map<string, number[]>();
  const ipOf = (req: Request) => (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0].trim() || req.socket.remoteAddress || 'x';
  const locked = (req: Request, res: Response) => {
    const ip = ipOf(req); const now = Date.now(); const f = (fails.get(ip) || []).filter((t) => t > now - 60_000);
    if (f.length >= 10) { res.setHeader('Retry-After', '60'); res.status(429).json({ error: 'Too many wrong keys. Wait a minute.' }); return null; }
    return { ip, now, f };
  };
  const reject = (box: { ip: string; now: number; f: number[] }, res: Response) => { box.f.push(box.now); fails.set(box.ip, box.f); return res.status(401).json({ error: 'Wrong admin key.' }); };
  const keyOnlyAuth = (req: Request, res: Response, next: NextFunction) => {
    const box = locked(req, res); if (!box) return;
    if (!opts.adminKey) return res.status(503).json({ error: 'Admin is not configured.' });
    const k = String(req.headers['x-admin-key'] || '').slice(0, 200);
    if (!keyMatches(k, opts.adminKey)) return reject(box, res);
    next();
  };
  const adminAuth = (req: Request, res: Response, next: NextFunction) => {
    const box = locked(req, res); if (!box) return;
    if (!opts.adminKey) return res.status(503).json({ error: 'Admin is not configured.' });
    const k = String(req.headers['x-admin-key'] || '').slice(0, 200);
    if (keyMatches(k, opts.adminKey)) return next();
    db.query("SELECT v FROM an_settings WHERE k = 'admin_password'").then((r) => {
      const hash = r.rows[0]?.v as string | undefined;
      if (hash && k && verifyPassword(k, hash)) return next();
      return reject(box, res);
    }).catch(next);
  };
  const A = [adminLimit, adminAuth];
  const wrap = (fn: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next); };

  // ------------------------------ public collection ------------------------------
  const vidOf = (v: unknown) => { const s = clean(v, 40); if (!ID.test(s)) throw new Bad('bad id'); return s; };
  app.post('/a/collect', collectLimit, wrap(async (req, res) => {
    const b = req.body || {}; const vid = vidOf(b.vid); const sid = vidOf(b.sid); const uid = opt(b.uid, 40) && opt(b.uid, 40) !== 'guest' ? opt(b.uid, 40) : null; const m = b.m && typeof b.m === 'object' ? b.m : {};
    const country = opt(req.headers['cf-ipcountry'] || req.headers['x-vercel-ip-country'] || req.headers['x-country-code'] || req.headers['x-railway-country'], 8);
    const seen = (await db.query('SELECT 1 FROM an_visitors WHERE vid = $1', [vid])).rows.length > 0;
    const ins = (await db.query(
      `INSERT INTO an_sessions (sid, vid, uid, is_new, device, browser, country, source, medium, campaign, referrer, pwa, entry) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       ON CONFLICT (sid) DO UPDATE SET last_seen = now(), uid = COALESCE(EXCLUDED.uid, an_sessions.uid) RETURNING (xmax = 0) AS inserted`,
      [sid, vid, uid, !seen, opt(m.dev, 12), opt(m.br, 20), country, opt(m.src, 40), opt(m.med, 40), opt(m.cmp, 60), opt(m.ref, 80), m.pwa === true, opt(m.entry, 120)])).rows[0];
    await db.query(
      `INSERT INTO an_visitors (vid, sessions, country, device, browser, uid) VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (vid) DO UPDATE SET last_seen = now(), sessions = an_visitors.sessions + $2, country = COALESCE(EXCLUDED.country, an_visitors.country), device = COALESCE(EXCLUDED.device, an_visitors.device), browser = COALESCE(EXCLUDED.browser, an_visitors.browser), uid = COALESCE(EXCLUDED.uid, an_visitors.uid)`,
      [vid, ins?.inserted ? 1 : 0, country, opt(m.dev, 12), opt(m.br, 20), uid]);
    if (uid) await db.query('UPDATE an_users SET last_seen = now() WHERE uid = $1', [uid]);
    const evs: any[] = Array.isArray(b.e) ? b.e.slice(0, 40) : [];
    for (const e of evs) {
      const t = e?.t;
      if (t === 'view') { const r = route(e.r); await db.query('INSERT INTO an_events (vid, sid, type, route) VALUES ($1,$2,$3,$4)', [vid, sid, 'view', r]); await db.query('INSERT INTO an_pagetime (sid, route, secs, views) VALUES ($1,$2,0,1) ON CONFLICT (sid, route) DO UPDATE SET views = an_pagetime.views + 1', [sid, r]); await db.query('UPDATE an_sessions SET pages = pages + 1 WHERE sid = $1', [sid]); }
      else if (t === 'time') { const d = ci(e.d, 0, 60); if (!d) continue; const r = route(e.r); await db.query('INSERT INTO an_pagetime (sid, route, secs, views) VALUES ($1,$2,$3,0) ON CONFLICT (sid, route) DO UPDATE SET secs = an_pagetime.secs + $3', [sid, r, d]); await db.query('UPDATE an_sessions SET active_sec = LEAST(active_sec + $2, 21600) WHERE sid = $1', [sid, d]); }
      else if (t === 'ev') { const n = clean(e.n, 40); if (!NAME.test(n)) continue; await db.query('INSERT INTO an_events (vid, sid, type, route, name, props) VALUES ($1,$2,$3,$4,$5,$6)', [vid, sid, 'ev', route(e.r), n, props(e.p) ? JSON.stringify(props(e.p)) : null]); }
    }
    res.sendStatus(204);
  }));

  app.post('/a/user', writeLimit, wrap(async (req, res) => {
    const b = req.body || {}; const vid = vidOf(b.vid); const uid = clean(b.uid, 40); if (!ID.test(uid)) throw new Bad('bad uid');
    const name = str(b.name, 60, 'name'); const email = str(b.email, 120, 'email').toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Bad('bad email');
    let at = new Date(String(b.createdAt || '')); if (isNaN(+at) || +at > Date.now() || +at < Date.UTC(2020, 0, 1)) at = new Date();
    await db.query(
      `INSERT INTO an_users (uid, vid, name, email, goal, signup_at, logins) VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (uid) DO UPDATE SET vid = EXCLUDED.vid, name = EXCLUDED.name, email = EXCLUDED.email, goal = COALESCE(EXCLUDED.goal, an_users.goal), last_seen = now(), logins = an_users.logins + $7`,
      [uid, vid, name, email, opt(b.goal, 40), at.toISOString(), b.login ? 1 : 0]);
    res.sendStatus(204);
  }));

  /** Public: percentile of a score among real attempts of one exam. Returns only counts — no names, no rows. */
  app.get('/a/percentile', collectLimit, wrap(async (req, res) => {
    const exam = clean(req.query.exam, 60); const pct = Number(req.query.pct); const MIN = 30;
    if (!exam || !/^[A-Za-z0-9_.:-]+$/.test(exam) || !isFinite(pct) || pct < -1000 || pct > 1000) throw new Bad('bad query');
    const { rows } = await db.query(
      `SELECT count(*)::int AS n, count(*) FILTER (WHERE 100.0 * score / max < $2)::int AS below, count(*) FILTER (WHERE abs(100.0 * score / max - $2) < 0.005)::int AS eq
       FROM an_attempts WHERE exam_id = $1 AND kind = 'exam' AND max > 0 AND vid NOT LIKE 'zz-test-%' AND id NOT LIKE 'zz-test-%' AND (uid IS NULL OR uid NOT LIKE 'zz-test-%')`, [exam, pct]);
    const r = rows[0] || { n: 0, below: 0, eq: 0 };
    if (r.n < MIN) return res.json({ n: r.n, min: MIN });
    res.json({ n: r.n, min: MIN, percentile: Math.round(((r.below + r.eq / 2) / r.n) * 1000) / 10 });
  }));

  app.post('/a/attempts', writeLimit, wrap(async (req, res) => {
    const b = req.body || {}; const vid = vidOf(b.vid); const uidRaw = clean(b.uid, 40); const uid = uidRaw && uidRaw !== 'guest' && ID.test(uidRaw) ? uidRaw : null;
    const list: any[] = Array.isArray(b.attempts) ? b.attempts.slice(0, 50) : []; let saved = 0;
    for (const a of list) {
      try {
        const id = clean(a?.id, 40); if (!ID.test(id)) continue; const max = cf(a.max, 0, 100000); let at = new Date(String(a.at || '')); if (isNaN(+at) || +at > Date.now() + 3600_000) at = new Date();
        const sections = (Array.isArray(a.sections) ? a.sections : []).slice(0, 20).map((s: any) => ({ name: clean(s?.name, 80), total: ci(s?.total, 0, 5000), attempted: ci(s?.attempted, 0, 5000), correct: ci(s?.correct, 0, 5000), wrong: ci(s?.wrong, 0, 5000), score: cf(s?.score, -100000, 100000), max: cf(s?.max, 0, 100000), timeSec: ci(s?.timeSec, 0, 86400) }));
        const topics = (Array.isArray(a.topics) ? a.topics : []).slice(0, 80).map((t: any) => ({ subject: clean(t?.subject, 40), topic: clean(t?.topic, 80), total: ci(t?.total, 0, 5000), attempted: ci(t?.attempted, 0, 5000), correct: ci(t?.correct, 0, 5000), wrong: ci(t?.wrong, 0, 5000), timeSec: ci(t?.timeSec, 0, 86400) }));
        await db.query(
          `INSERT INTO an_attempts (id, vid, uid, at, kind, exam_id, title, level, total, attempted, correct, wrong, skipped, score, max, accuracy, time_sec, passed, challenge, sections, topics) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
           ON CONFLICT (id, vid) DO UPDATE SET uid = COALESCE(EXCLUDED.uid, an_attempts.uid), score = EXCLUDED.score, accuracy = EXCLUDED.accuracy`,
          [id, vid, uid, at.toISOString(), opt(a.kind, 12), opt(a.examId, 60), clean(a.title, 120) || 'Test', opt(a.level, 12), ci(a.total, 0, 5000), ci(a.attempted, 0, 5000), ci(a.correct, 0, 5000), ci(a.wrong, 0, 5000), ci(a.skipped, 0, 5000), cf(a.score, -100000, 100000), max, cf(a.accuracy, 0, 100), ci(a.timeSec, 0, 86400), typeof a.passed === 'boolean' ? a.passed : null, a.challenge === true, JSON.stringify(sections), JSON.stringify(topics)]);
        saved++;
      } catch { /* skip one bad item */ }
    }
    res.status(200).json({ saved });
  }));

  // ------------------------------ admin ------------------------------
  app.get('/admin/ping', ...A, (_q, res) => res.json({ ok: true }));
  // ADMIN_KEY only: stores a salted scrypt hash of the admin password. The password itself is never saved.
  app.post('/admin/set-password', adminLimit, keyOnlyAuth, wrap(async (req, res) => {
    const pw = clean((req.body || {}).password, 200);
    if (pw.length < 8) throw new Bad('Password must be at least 8 characters.');
    await db.query("INSERT INTO an_settings (k, v) VALUES ('admin_password', $1) ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v, updated_at = now()", [hashPassword(pw)]);
    res.json({ ok: true });
  }));


  app.get('/admin/overview', ...A, wrap(async (req, res) => {
    const range = String(req.query.range || '7d'); const n = range === 'today' ? 1 : range === '30d' ? 30 : 7; const q = (s: string, p: unknown[] = [n]) => db.query(s, p).then((r) => r.rows);
    const S = `an_sessions s WHERE s.started >= ${SINCE}`;
    const [kpi] = await q(`SELECT count(DISTINCT vid)::int visitors, count(*)::int sessions, COALESCE(sum(pages),0)::int pageviews, COALESCE(avg(active_sec),0)::float avg_sec, COALESCE(sum(active_sec),0)::int total_sec, count(DISTINCT vid) FILTER (WHERE is_new)::int new_visitors, count(*) FILTER (WHERE pages <= 1)::int single FROM ${S}`);
    const daily = await q(`SELECT to_char(d::date, 'YYYY-MM-DD') AS day, count(DISTINCT s.vid)::int visitors, count(s.sid)::int sessions, COALESCE(sum(s.pages),0)::int pageviews, COALESCE(sum(s.active_sec),0)::int secs FROM generate_series((now() AT TIME ZONE ${IST})::date - 29, (now() AT TIME ZONE ${IST})::date, interval '1 day') d LEFT JOIN an_sessions s ON (s.started AT TIME ZONE ${IST})::date = d::date GROUP BY d ORDER BY d`, []);
    const by = (col: string) => q(`SELECT COALESCE(${col}, 'Unknown') k, count(*)::int n FROM ${S} GROUP BY 1 ORDER BY n DESC LIMIT 10`);
    const [devices, browsers, countries, sources] = await Promise.all([by('device'), by('browser'), by('country'), by('source')]);
    const utm = await q(`SELECT source, medium, campaign, count(*)::int n FROM ${S} AND (medium IS NOT NULL OR campaign IS NOT NULL) GROUP BY 1,2,3 ORDER BY n DESC LIMIT 15`);
    const pages = await q(`SELECT p.route, sum(p.views)::int views, sum(p.secs)::int secs, count(DISTINCT s.vid)::int visitors FROM an_pagetime p JOIN an_sessions s ON s.sid = p.sid WHERE s.started >= ${SINCE} GROUP BY p.route ORDER BY views DESC LIMIT 20`);
    const events = await q(`SELECT name, count(*)::int n, count(DISTINCT vid)::int u FROM an_events WHERE type = 'ev' AND ts >= ${SINCE} GROUP BY name ORDER BY n DESC`);
    const started = await q(`SELECT COALESCE(props->>'exam', '(none)') k, count(*)::int n FROM an_events WHERE name = 'mock_start' AND ts >= ${SINCE} GROUP BY 1 ORDER BY n DESC LIMIT 10`);
    const finished = await q(`SELECT COALESCE(exam_id, '(' || COALESCE(kind,'other') || ')') k, max(title) title, count(*)::int n, COALESCE(avg(100*score/NULLIF(max,0)),0)::float avg_pct FROM an_attempts WHERE at >= ${SINCE} GROUP BY 1 ORDER BY n DESC LIMIT 10`);
    const att = await q(`SELECT count(*)::int n, count(DISTINCT COALESCE(uid, vid))::int takers FROM an_attempts WHERE at >= ${SINCE}`);
    const live = await q(`SELECT s.vid, s.device, s.source, (SELECT route FROM an_events e WHERE e.sid = s.sid AND e.type = 'view' ORDER BY e.id DESC LIMIT 1) route FROM an_sessions s WHERE s.last_seen > now() - interval '5 minutes' ORDER BY s.last_seen DESC LIMIT 30`, []);
    const [tot] = await q(`SELECT (SELECT count(*) FROM an_visitors)::int visitors, (SELECT count(*) FROM an_users)::int users, (SELECT count(*) FROM an_attempts)::int attempts, (SELECT count(*) FROM an_sessions)::int sessions, (SELECT min(first_seen) FROM an_visitors) since`, []);
    res.json({ range, kpi: { ...kpi, returning_visitors: kpi.visitors - kpi.new_visitors }, daily, devices, browsers, countries, sources, utm, pages, events, started, finished, attempts: att[0], live: { count: new Set(live.map((l) => l.vid)).size, list: live }, totals: tot });
  }));

  const PEOPLE = `
    SELECT 'u:' || u.uid AS pk, false AS guest, u.name, u.email, u.goal, u.signup_at, u.logins,
      GREATEST(u.last_seen, COALESCE((SELECT max(last_seen) FROM an_sessions WHERE uid = u.uid), u.last_seen)) AS last_seen,
      COALESCE((SELECT sum(active_sec) FROM an_sessions WHERE uid = u.uid), 0)::int AS total_sec,
      (SELECT count(*) FROM an_sessions WHERE uid = u.uid)::int AS sessions,
      (SELECT count(*) FROM an_attempts WHERE uid = u.uid)::int AS mocks,
      (SELECT avg(100*score/NULLIF(max,0)) FROM an_attempts WHERE uid = u.uid)::float AS avg_pct
    FROM an_users u
    UNION ALL
    SELECT 'g:' || v.vid, true, 'Guest …' || right(v.vid, 5), NULL, NULL, v.first_seen, 0, v.last_seen,
      COALESCE((SELECT sum(active_sec) FROM an_sessions WHERE vid = v.vid), 0)::int, (SELECT count(*) FROM an_sessions WHERE vid = v.vid)::int,
      (SELECT count(*) FROM an_attempts WHERE vid = v.vid AND uid IS NULL)::int, (SELECT avg(100*score/NULLIF(max,0)) FROM an_attempts WHERE vid = v.vid AND uid IS NULL)::float
    FROM an_visitors v WHERE EXISTS (SELECT 1 FROM an_attempts a WHERE a.vid = v.vid AND a.uid IS NULL)`;
  app.get('/admin/users', ...A, wrap(async (_req, res) => { const rows = (await db.query(`SELECT * FROM (${PEOPLE}) p ORDER BY last_seen DESC LIMIT 3000`)).rows; res.json({ users: rows }); }));

  app.get('/admin/people/:pk', ...A, wrap(async (req, res) => {
    const pk = String(req.params.pk); const guest = pk.startsWith('g:'); const id = pk.slice(2); if (!/^[ug]:/.test(pk) || !ID.test(id)) throw new Bad('bad id');
    const person = (await db.query(`SELECT * FROM (${PEOPLE}) p WHERE pk = $1`, [pk])).rows[0]; if (!person) return res.status(404).json({ error: 'Not found' });
    const sessions = (await db.query(guest ? 'SELECT * FROM an_sessions WHERE vid = $1 ORDER BY started DESC LIMIT 60' : 'SELECT * FROM an_sessions WHERE uid = $1 ORDER BY started DESC LIMIT 60', [id])).rows;
    const attempts = (await db.query(guest ? 'SELECT * FROM an_attempts WHERE vid = $1 AND uid IS NULL ORDER BY at DESC LIMIT 200' : 'SELECT * FROM an_attempts WHERE uid = $1 ORDER BY at DESC LIMIT 200', [id])).rows;
    const sids = sessions.map((s) => s.sid); const events = sids.length ? (await db.query('SELECT ts, type, route, name, props FROM an_events WHERE sid = ANY($1::text[]) ORDER BY ts DESC LIMIT 250', [sids])).rows : [];
    res.json({ person, sessions, attempts, events });
  }));

  app.get('/admin/exams', ...A, wrap(async (_req, res) => {
    const rows = (await db.query(`SELECT COALESCE(exam_id, '(' || COALESCE(kind,'other') || ')') AS key, max(title) AS title, max(kind) AS kind, count(*)::int AS attempts, count(DISTINCT COALESCE(uid, vid))::int AS takers, COALESCE(avg(100*score/NULLIF(max,0)),0)::float AS avg_pct, COALESCE(max(100*score/NULLIF(max,0)),0)::float AS top_pct, COALESCE(avg(accuracy),0)::float AS avg_acc, COALESCE(avg(time_sec),0)::float AS avg_time, max(at) AS last_at FROM an_attempts GROUP BY 1 ORDER BY attempts DESC LIMIT 300`)).rows;
    res.json({ exams: rows });
  }));
  app.get('/admin/exams/:key', ...A, wrap(async (req, res) => {
    const key = String(req.params.key).slice(0, 80); const isGen = key.startsWith('(');
    const rows = (await db.query(`SELECT a.id, a.at, a.title, a.score, a.max, a.accuracy, a.time_sec, a.sections, a.topics, a.uid, a.vid, u.name, u.email FROM an_attempts a LEFT JOIN an_users u ON u.uid = a.uid WHERE ${isGen ? "COALESCE(a.exam_id, '(' || COALESCE(a.kind,'other') || ')') = $1" : 'a.exam_id = $1'} ORDER BY a.at DESC LIMIT 5000`, [key])).rows;
    const dist = Array(10).fill(0); const tp = new Map<string, { subject: string; topic: string; attempted: number; correct: number }>(); const sp = new Map<string, { name: string; score: number; max: number; attempted: number; correct: number }>();
    for (const r of rows) {
      dist[Math.min(9, Math.floor(pct(Number(r.score), Number(r.max)) / 10))]++;
      for (const t of r.topics || []) { const k = t.subject + '|' + t.topic; const o = tp.get(k) || { subject: t.subject, topic: t.topic, attempted: 0, correct: 0 }; o.attempted += t.attempted; o.correct += t.correct; tp.set(k, o); }
      for (const s of r.sections || []) { const o = sp.get(s.name) || { name: s.name, score: 0, max: 0, attempted: 0, correct: 0 }; o.score += s.score; o.max += s.max; o.attempted += s.attempted; o.correct += s.correct; sp.set(s.name, o); }
    }
    const topics = [...tp.values()].filter((t) => t.attempted >= 5).map((t) => ({ ...t, accuracy: (100 * t.correct) / t.attempted })).sort((a, b) => a.accuracy - b.accuracy).slice(0, 15);
    const sections = [...sp.values()].map((s) => ({ ...s, avg_pct: pct(s.score, s.max), accuracy: s.attempted ? (100 * s.correct) / s.attempted : 0 }));
    const top = [...rows].sort((a, b) => pct(Number(b.score), Number(b.max)) - pct(Number(a.score), Number(a.max))).slice(0, 10).map((r) => ({ name: r.name || 'Guest …' + String(r.vid).slice(-5), score: Number(r.score), max: Number(r.max), pct: pct(Number(r.score), Number(r.max)), at: r.at }));
    const pcts = rows.map((r) => pct(Number(r.score), Number(r.max)));
    res.json({ key, title: rows[0]?.title || key, attempts: rows.length, avg_pct: pcts.length ? pcts.reduce((a, b) => a + b, 0) / pcts.length : 0, top_pct: pcts.length ? Math.max(...pcts) : 0, dist, topics, sections, top, recent: rows.slice(0, 15).map((r) => ({ at: r.at, name: r.name || 'Guest …' + String(r.vid).slice(-5), score: Number(r.score), max: Number(r.max), accuracy: Number(r.accuracy), time_sec: r.time_sec })) });
  }));

  app.get('/admin/results', ...A, wrap(async (req, res) => {
    const limit = ci(req.query.limit, 1, 200, 50); const offset = ci(req.query.offset, 0, 100000, 0);
    const rows = (await db.query(`SELECT a.id, a.at, a.kind, a.exam_id, a.title, a.level, a.score, a.max, a.accuracy, a.time_sec, a.total, a.correct, a.wrong, a.skipped, a.challenge, a.sections, CASE WHEN a.uid IS NULL THEN 'g:' || a.vid ELSE 'u:' || a.uid END AS pk, u.name, u.email FROM an_attempts a LEFT JOIN an_users u ON u.uid = a.uid ORDER BY a.at DESC LIMIT $1 OFFSET $2`, [limit, offset])).rows;
    const total = (await db.query('SELECT count(*)::int n FROM an_attempts')).rows[0].n; res.json({ results: rows, total });
  }));

  const sendCsv = (res: Response, name: string, body: string) => { res.setHeader('Content-Type', 'text/csv; charset=utf-8'); res.setHeader('Content-Disposition', `attachment; filename="${name}"`); res.send(body); };
  app.get('/admin/export/users.csv', ...A, wrap(async (_req, res) => {
    const rows = (await db.query(`SELECT * FROM (${PEOPLE}) p ORDER BY signup_at DESC LIMIT 20000`)).rows;
    sendCsv(res, 'prepnova-users.csv', csv(['type', 'name', 'email', 'goal', 'signup_or_first_seen', 'last_seen', 'logins', 'sessions', 'total_time_sec', 'mocks', 'avg_score_pct'], rows.map((r) => [r.guest ? 'guest' : 'user', r.guest ? '' : r.name, r.email, r.goal, r.signup_at, r.last_seen, r.logins, r.sessions, r.total_sec, r.mocks, r.avg_pct == null ? '' : Math.round(r.avg_pct * 10) / 10])));
  }));
  app.get('/admin/export/results.csv', ...A, wrap(async (_req, res) => {
    const rows = (await db.query(`SELECT a.*, u.name, u.email FROM an_attempts a LEFT JOIN an_users u ON u.uid = a.uid ORDER BY a.at DESC LIMIT 50000`)).rows;
    sendCsv(res, 'prepnova-results.csv', csv(['date', 'person', 'email', 'exam_id', 'title', 'kind', 'level', 'score', 'max', 'score_pct', 'accuracy', 'time_sec', 'questions', 'correct', 'wrong', 'skipped', 'challenge', 'sections'], rows.map((r) => [r.at, r.name || 'Guest …' + String(r.vid).slice(-5), r.email, r.exam_id, r.title, r.kind, r.level, r.score, r.max, Math.round(pct(r.score, r.max) * 10) / 10, r.accuracy, r.time_sec, r.total, r.correct, r.wrong, r.skipped, r.challenge, (r.sections || []).map((s: any) => `${s.name} ${s.score}/${s.max}`).join('; ')])));
  }));

  /** Deletes ONLY rows whose ids start with "zz-test-" (used to clean up automated test traffic). */
  app.post('/admin/purge-test', ...A, wrap(async (req, res) => {
    const L = 'zz-test-%'; const out: Record<string, number> = {};
    // Optional {before: ISO time}: also clears everything created before that moment (used once to drop pre-launch test traffic).
    const before = req.body && typeof req.body.before === 'string' && !isNaN(Date.parse(req.body.before)) ? new Date(req.body.before).toISOString() : null;
    if (before) {
      const d2 = async (name: string, sql: string) => { out[name] = (await db.query(`WITH d AS (${sql} RETURNING 1) SELECT count(*)::int n FROM d`, [before])).rows[0].n; };
      const V = 'SELECT vid FROM an_visitors WHERE first_seen < $1::timestamptz';
      await d2('events_b', `DELETE FROM an_events WHERE vid IN (${V})`);
      await d2('pagetime_b', `DELETE FROM an_pagetime WHERE sid IN (SELECT sid FROM an_sessions WHERE vid IN (${V}))`);
      await d2('sessions_b', `DELETE FROM an_sessions WHERE vid IN (${V})`);
      await d2('attempts_b', `DELETE FROM an_attempts WHERE vid IN (${V}) OR uid IN (SELECT uid FROM an_users WHERE vid IN (${V}) OR signup_at < $1::timestamptz)`);
      await d2('users_b', `DELETE FROM an_users WHERE vid IN (${V}) OR signup_at < $1::timestamptz`);
      await d2('visitors_b', 'DELETE FROM an_visitors WHERE first_seen < $1::timestamptz');
    }
    const del = async (name: string, sql: string) => { out[name] = (await db.query(`WITH d AS (${sql} RETURNING 1) SELECT count(*)::int n FROM d`, [L])).rows[0].n; };
    await del('events', 'DELETE FROM an_events WHERE vid LIKE $1 OR sid LIKE $1'); await del('pagetime', 'DELETE FROM an_pagetime WHERE sid LIKE $1');
    await del('sessions', 'DELETE FROM an_sessions WHERE vid LIKE $1 OR sid LIKE $1'); await del('attempts', 'DELETE FROM an_attempts WHERE vid LIKE $1 OR uid LIKE $1');
    await del('users', 'DELETE FROM an_users WHERE uid LIKE $1 OR vid LIKE $1'); await del('visitors', 'DELETE FROM an_visitors WHERE vid LIKE $1');
    res.json(out);
  }));
}

// ------------------------------ optional AI proxy ------------------------------
// Off by default. To enable, set on the challenge-api service: AI_API_KEY (an OpenAI-compatible key),
// optionally AI_BASE_URL (default https://api.openai.com/v1), AI_MODEL (default gpt-4o-mini), AI_DAILY_CAP (default 500 requests/day).
function mountAIProxy(app: Express, env: Record<string, string | undefined> = process.env) {
  const key = env.AI_API_KEY; const base = (env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, ''); const model = env.AI_MODEL || 'gpt-4o-mini';
  const cap = Math.max(1, Number(env.AI_DAILY_CAP) || 500); let day = ''; let used = 0;
  const limit = rateLimit(20);
  app.get('/ai/status', (_q, res) => res.json({ enabled: !!key }));
  app.post('/ai/chat', limit, async (req: Request, res: Response) => {
    if (!key) return res.status(503).json({ error: 'Server AI is not configured.' });
    const today = new Date().toISOString().slice(0, 10); if (today !== day) { day = today; used = 0; }
    if (used >= cap) return res.status(429).json({ error: 'Daily AI limit reached.' });
    const b = req.body || {}; const msgs: { role: string; content: string }[] = Array.isArray(b.messages) ? b.messages.slice(-16) : [];
    const clean = msgs.filter((m) => m && ['system', 'user', 'assistant'].includes(m.role) && typeof m.content === 'string').map((m) => ({ role: m.role, content: m.content.slice(0, 12000) }));
    if (!clean.length || clean.reduce((a, m) => a + m.content.length, 0) > 40000) return res.status(400).json({ error: 'bad messages' });
    used++;
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 60000);
    try {
      const r = await fetch(base + '/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify({ model, messages: clean, temperature: Math.min(1, Math.max(0, Number(b.temperature) || 0.6)), max_tokens: 1500, ...(b.json ? { response_format: { type: 'json_object' } } : {}) }) });
      if (!r.ok) return res.status(r.status === 429 ? 429 : 502).json({ error: `AI upstream error ${r.status}` });
      const j: any = await r.json(); res.json({ reply: String(j.choices?.[0]?.message?.content ?? '') });
    } catch { res.status(504).json({ error: 'AI upstream timeout' }); } finally { clearTimeout(t); }
  });
}

// ---------- entry (Railway Function, Bun runtime) ----------
const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');
const pool = new pg.Pool({ connectionString: url, max: 5 });
await pool.query(SCHEMA);
try { await pool.query(ANALYTICS_SCHEMA); } catch (e) { console.error('analytics schema failed', e); }
const port = Number(process.env.PORT) || 8080;
makeApp(pool, { adminKey: process.env.ADMIN_KEY }).listen(port, '0.0.0.0', () => console.log('prepnova-api listening on ' + port));

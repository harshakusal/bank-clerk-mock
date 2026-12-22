import express, { type Request, type Response, type NextFunction } from 'express';
import { randomBytes } from 'node:crypto';
import { mountAnalytics, mountAIProxy } from './analytics.js';
import { mountCore, type CoreOpts } from './core.js';

/** Minimal pool interface so tests can use an in-memory Postgres. */
export interface Db { query: (text: string, params?: unknown[]) => Promise<{ rows: any[] }> }

export const SCHEMA = `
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
export class Bad extends Error { status = 400; }
export const str = (v: unknown, max: number, field: string, min = 1): string => { if (typeof v !== 'string') throw new Bad(`${field} must be text`); const s = v.replace(/[\u0000-\u001f\u007f]/g, '').trim(); if (s.length < min || s.length > max) throw new Bad(`${field} must be ${min}-${max} characters`); return s; };
export const num = (v: unknown, lo: number, hi: number, field: string): number => { const n = Number(v); if (!Number.isFinite(n) || n < lo || n > hi) throw new Bad(`${field} out of range`); return Math.round(n * 100) / 100; };
export const ID = /^[A-Za-z0-9_-]{6,40}$/;
const clientId = (v: unknown, field = 'client') => { const s = str(v, 40, field, 6); if (!ID.test(s)) throw new Bad(`${field} is invalid`); return s; };
export interface ResultIn { name: string; score: number; max: number; accuracy: number; time: number; sections: { name: string; score: number; max: number }[] }
export function parseResult(b: any): ResultIn {
  const max = num(b?.max, 0, 10000, 'max');
  const sections = Array.isArray(b?.sections) ? b.sections.slice(0, 20).map((s: any) => ({ name: str(s?.name, 80, 'section name'), score: num(s?.score, -10000, 10000, 'section score'), max: num(s?.max, 0, 10000, 'section max') })) : [];
  return { name: str(b?.name, 30, 'name'), score: num(b?.score, -max, max, 'score'), max, accuracy: num(b?.accuracy, 0, 100, 'accuracy'), time: Math.round(num(b?.time, 0, 6 * 3600, 'time')), sections };
}
const newId = () => randomBytes(9).toString('base64url'); // 12 chars

// ---------- tiny in-memory rate limiter (per IP, sliding minute) ----------
export function rateLimit(limit: number) {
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

// PrepNova's own domain (getrighthire.in) plus the old GitHub Pages origin and localhost, kept during the domain move.
const ALLOWED = [/^https:\/\/(www\.)?getrighthire\.in$/, /^https:\/\/harshakusal\.github\.io$/, /^http:\/\/localhost(:\d+)?$/, /^http:\/\/127\.0\.0\.1(:\d+)?$/];
const board = (rows: any[]) => rows.map((r) => ({ name: r.name, score: Number(r.score), max: Number(r.max), accuracy: Number(r.accuracy), time: Number(r.time_sec), sections: r.sections, owner: !!r.is_owner, at: new Date(r.created_at).toISOString() }))
  .sort((a, b) => b.score - a.score || b.accuracy - a.accuracy || a.time - b.time)
  .map((r, i) => ({ rank: i + 1, ...r }));

export function makeApp(db: Db, opts: { adminKey?: string; aiEnv?: Record<string, string | undefined>; core?: CoreOpts } = {}) {
  const app = express();
  app.disable('x-powered-by'); app.set('trust proxy', true);
  app.use((req, res, next) => {
    const o = req.headers.origin; if (o && ALLOWED.some((r) => r.test(o))) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); }
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Guest-Id, X-Admin-Key'); res.setHeader('Access-Control-Max-Age', '86400');
    res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') return res.sendStatus(204); next();
  });
  const jsonSmall = express.json({ limit: '200kb', type: ['application/json', 'text/plain'] }); const jsonBig = express.json({ limit: '7mb', type: ['application/json', 'text/plain'] });
  app.use((req, res, next) => (req.path === '/api/ai/doubt-solver' ? jsonBig : jsonSmall)(req, res, next));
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

  mountCore(app, db, { adminKey: opts.adminKey, ...opts.core });
  mountAnalytics(app, db, opts);
  mountAIProxy(app, opts.aiEnv);

  app.use((_q, res) => res.status(404).json({ error: 'Not found' }));
  app.use((e: any, _q: Request, res: Response, _n: NextFunction) => {
    if (e instanceof Bad || e?.type === 'entity.parse.failed' || e?.type === 'entity.too.large') return res.status(e.status || 400).json({ error: e instanceof Bad ? e.message : 'Invalid request body' });
    console.error(e); res.status(500).json({ error: 'Server error' });
  });
  return app;
}

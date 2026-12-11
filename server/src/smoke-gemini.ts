// Manual smoke test against the REAL Gemini API (needs GEMINI_API_KEY in env). Not part of npm test.
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { makeApp, SCHEMA } from './app.js';
import { CORE_SCHEMA } from './core.js';
const pg = new PGlite(); await pg.exec(SCHEMA); await pg.exec(CORE_SCHEMA);
const db = { query: (t: string, p?: unknown[]) => pg.query(t, p as any[]) as Promise<{ rows: any[] }> };
const srv = makeApp(db, { core: { jwtSecret: 'smoke', geminiKey: process.env.GEMINI_API_KEY } }).listen(0); const B = `http://127.0.0.1:${(srv.address() as any).port}`;
const post = async (p: string, b: unknown) => { const t = Date.now(); const r = await fetch(B + p, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Guest-Id': 'smoke' + Math.random().toString(36).slice(2, 10) }, body: JSON.stringify(b) }); const j: any = await r.json(); console.log('\n==', p, r.status, (Date.now() - t) + 'ms'); console.log(JSON.stringify(j, null, 1).slice(0, 1500)); return j; };
await post('/api/ai/explain', { question_id: 'smoke-1', language: 'te', question: { q: 'A train 150 m long passes a pole in 15 seconds. What is its speed in km/h?', opts: ['36', '40', '45', '54', '30'], ans: 0, topic: 'Speed Time Distance' } });
await post('/api/ai/mistake-coach', { language: 'en', exam: 'IBPS RRB Clerk', count: 5, items: [{ q: 'What is 15% of 240?', opts: ['36', '32', '30', '40', '38'], ans: 0, chosen: 1, time_sec: 6, topic: 'Percentage', subject: 'quant' }, { q: 'Find the wrong number: 2, 6, 12, 20, 31, 42', opts: ['6', '12', '20', '31', '42'], ans: 3, chosen: null, time_sec: 70, topic: 'Number Series', subject: 'quant' }] });
await post('/api/ai/doubt-solver', { language: 'hi', image: 'data:image/png;base64,' + readFileSync('/tmp/q.png').toString('base64') });
await post('/api/ai/flashcards', { topic: 'Simple and Compound Interest', language: 'en', count: 5 });
srv.close(); await pg.close();

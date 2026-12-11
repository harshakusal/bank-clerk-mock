// End-to-end test of the /api core against a real in-process Postgres (PGlite) with a fake Gemini.
import { PGlite } from '@electric-sql/pglite';
import { makeApp, SCHEMA } from './app.js';
import { ANALYTICS_SCHEMA } from './analytics.js';
import { CORE_SCHEMA, sm2Next, coreToQ, coreSignJwt, coreVerifyJwt, type CoreGemini } from './core.js';

const pg = new PGlite(); await pg.exec(SCHEMA); await pg.exec(ANALYTICS_SCHEMA); await pg.exec(CORE_SCHEMA); await pg.exec(CORE_SCHEMA); // idempotent
const db = { query: (t: string, p?: unknown[]) => pg.query(t, p as any[]) as Promise<{ rows: any[] }> };
let calls = 0; let lastParts: any[] = [];
const fake: CoreGemini = async ({ parts }) => {
  calls++; lastParts = parts; const t = parts.map((p: any) => p.text || '').join(' ');
  const mcq = (i: number) => ({ subject: 'quant', topic: 'Percentage', q: `Drill question ${i}: 20% of ${50 * (i + 1)} is?`, options: [`${10 * (i + 1)}`, `${10 * (i + 1) + 1}`, `${10 * (i + 1) + 2}`, `${10 * (i + 1) + 3}`], answer: 0, exp: ['20% = 1/5'], tip: 'divide by 5' });
  if (t.includes('flashcards')) return { cards: [{ topic: 'Percentage', kind: 'formula', front: 'x% of y = ?', back: 'x*y/100' }, { topic: 'Percentage', kind: 'shortcut', front: '20% = ?', back: '1/5' }, { topic: 'Percentage', kind: 'trap', front: 'Successive 10% and 10%?', back: '21%, not 20%' }] };
  if (t.includes('recovery drill')) return { summary: 'Speed errors in percentage.', patterns: [{ type: 'speed', topic: 'Percentage', evidence: 'Q1', fix: 'Slow down' }], focus_topics: ['Percentage'], drill: Array.from({ length: 6 }, (_, i) => mcq(i)) };
  if (t.includes('Solve it')) return { question_read: 'What is 20% of 50?', answer: '10', shortcut_trick: 'Divide by 5', step_by_step: ['20% = 1/5', '50/5 = 10'], common_trap: 'Multiplying by 20', takeaway: '20% = 1/5', topic: 'Percentage', subject: 'quant', similar_questions: [mcq(1), mcq(2)] };
  return { answer_letter: 'A', shortcut_trick: 'Divide by 5', step_by_step: ['20% means 20/100', '= 1/5'], common_trap: 'Choosing 20', takeaway: '20% = 1/5' };
};
const srv = makeApp(db, { adminKey: 'admin-test-key', core: { jwtSecret: 'test-secret-123', gemini: fake, userDailyAI: 3, guestDailyAI: 2 } }).listen(0);
const B = `http://127.0.0.1:${(srv.address() as any).port}`;
const j = async (path: string, body?: unknown, h: Record<string, string> = {}, method?: string) => { const r = await fetch(B + path, { method: method || (body ? 'POST' : 'GET'), headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173', ...h }, body: body ? JSON.stringify(body) : undefined }); return { s: r.status, b: (await r.json().catch(() => ({}))) as any, h: r.headers }; };
let fails = 0; const ok = (c: boolean, m: string, extra?: unknown) => { if (!c) { fails++; console.error('FAIL', m, extra !== undefined ? JSON.stringify(extra).slice(0, 400) : ''); } else console.log('ok  ', m); };

// unit
const c1 = sm2Next({ ease: 2.5, interval_days: 0, reps: 0, lapses: 0 }, 'good'); ok(c1.reps === 1 && c1.interval_days === 1, 'sm2 first good = 1 day');
const c2 = sm2Next(c1, 'good'); ok(c2.interval_days === 6, 'sm2 second good = 6 days'); const c3 = sm2Next(c2, 'good'); ok(c3.interval_days === 15, 'sm2 third good = 6*2.5', c3);
const ca = sm2Next(c3, 'again'); ok(ca.reps === 0 && ca.lapses === 1 && ca.interval_days < 0.01 && ca.ease < c3.ease, 'sm2 again resets');
ok(sm2Next(c2, 'easy').interval_days > sm2Next(c2, 'hard').interval_days, 'sm2 easy > hard');
ok(coreToQ({ q: 'x', options: ['a', 'a', 'b', 'c'], answer: 0 }, { subject: 's', topic: 't' }, '') === null, 'toQ rejects duplicate options');
ok(coreToQ({ q: 'x', options: ['a', 'b', 'c', 'd'], answer: 'B' }, { subject: 's', topic: 't' }, '')?.ans === 1, 'toQ letter answer');
ok(coreVerifyJwt(coreSignJwt({ sub: 'u' }, 's'), 's')?.sub === 'u' && coreVerifyJwt(coreSignJwt({ sub: 'u' }, 's'), 'x') === null && coreVerifyJwt(coreSignJwt({ sub: 'u' }, 's', -5), 's') === null, 'jwt sign/verify/expiry');

// health + cors
const h = await j('/api/health'); ok(h.s === 200 && h.b.ok && h.b.auth && h.b.ai, 'health', h.b); ok(h.h.get('access-control-allow-origin') === 'http://localhost:5173', 'CORS localhost');
const pre = await fetch(B + '/api/attempts', { method: 'OPTIONS', headers: { Origin: 'https://harshakusal.github.io' } }); ok(pre.status === 204 && /Authorization/.test(pre.headers.get('access-control-allow-headers') || ''), 'CORS preflight allows Authorization');

// guest practice
const G = { 'X-Guest-Id': 'guestAAA111' };
const att = (id: string, score: number, extra: any = {}) => ({ client_id: id, exam_id: 'ibps-rrb-clerk', title: 'RRB Clerk', kind: 'exam', level: 'Moderate', total: 80, attempted: 70, correct: Math.round(score), wrong: 10, skipped: 10, score, max: 80, accuracy: 80, time_sec: 2400, sections: [{ name: 'Reasoning', attempted: 35, correct: 30, timeSec: 1200 }], topics: [{ subject: 'quant', topic: 'Percentage', total: 10, attempted: 10, correct: 3, wrong: 7, timeSec: 400 }, { subject: 'reasoning', topic: 'Puzzle', total: 10, attempted: 8, correct: 8, wrong: 0, timeSec: 600 }], ...extra });
const g1 = await j('/api/attempts', { attempt: att('local1', 40), responses: [{ question_id: 'q1', topic: 'Percentage', chosen: 1, correct: false, time_sec: 5 }, { question_id: 'q2', chosen: null, time_sec: 0 }] }, G);
ok(g1.s === 201 && g1.b.pct === 50 && g1.b.stats.attempts === 1 && g1.b.stats.participants === 1, 'guest saves attempt + live stats', g1.b);
ok((await j('/api/attempts', { attempt: att('local1', 40) }, G)).s === 201 && (await j('/api/attempts', undefined, G)).b.attempts.length === 1, 'resave is idempotent');
ok((await j('/api/attempts', { attempt: att('local1', 40) })).s === 400, 'no identity → 400');
const resp = (await db.query("SELECT status FROM question_responses ORDER BY question_id")).rows.map((r: any) => r.status).join(','); ok(resp === 'wrong,skipped', 'question responses stored', resp);
await j('/api/flashcards', { front: 'Guest card', back: 'b', topic: 'T' }, G);

// signup with guest migration
const su = await j('/api/auth/signup', { name: 'Ravi Kumar', email: 'Ravi@prepnova.test', password: 'secret12', target_exam: 'IBPS RRB Clerk', language: 'te', guest_id: 'guestAAA111' });
ok(su.s === 201 && su.b.token && su.b.user.language === 'te' && su.b.migrated.attempts === 1 && su.b.migrated.flashcards === 1, 'signup migrates guest data', su.b);
const A = { Authorization: 'Bearer ' + su.b.token };
ok((await j('/api/auth/signup', { name: 'X', email: 'ravi@prepnova.test', password: 'secret12' })).s === 409, 'duplicate email 409');
ok((await j('/api/auth/login', { email: 'ravi@prepnova.test', password: 'wrongpw' })).s === 401, 'bad password 401');
const li = await j('/api/auth/login', { email: 'RAVI@prepnova.test', password: 'secret12' }); ok(li.s === 200 && li.b.user.name === 'Ravi Kumar', 'login (case-insensitive email)');
ok((await j('/api/auth/me', undefined, A)).b.user.email === 'ravi@prepnova.test', 'me'); ok((await j('/api/auth/me', undefined, { Authorization: 'Bearer bad.token.x' })).s === 401, 'bad token 401');
const up = await j('/api/me', { language: 'hi', target_exam: 'SBI Clerk' }, A, 'PATCH'); ok(up.b.user.language === 'hi' && up.b.user.target_exam === 'SBI Clerk', 'update profile');
ok((await j('/api/attempts', undefined, A)).b.attempts.length === 1, 'account sees migrated attempt');
const bulk = await j('/api/attempts/bulk', { attempts: [att('local1', 40), att('local2', 60), { client_id: '!!' }] }, A); ok(bulk.b.saved === 2 && bulk.b.failed === 1, 'bulk sync idempotent', bulk.b);

// real percentile with two other learners
const su2 = await j('/api/auth/signup', { name: 'Sita', email: 'sita@prepnova.test', password: 'secret12' }); const A2 = { Authorization: 'Bearer ' + su2.b.token };
await j('/api/attempts', { attempt: att('sita1', 70) }, A2);
const su3 = await j('/api/auth/signup', { name: 'Real Person', email: 'real@gmail.com', password: 'secret12' }); const A3 = { Authorization: 'Bearer ' + su3.b.token };
const r3 = await j('/api/attempts', { attempt: att('real1', 20) }, A3);
ok(r3.b.stats.attempts === 1 && r3.b.stats.participants === 1, 'public stats exclude test accounts (no fake counts)', r3.b.stats);
const pAdmin = await j('/api/stats/percentile?exam=ibps-rrb-clerk&pct=75&level=Moderate', undefined, { 'X-Admin-Key': 'admin-test-key' });
// pcts: 50, 75, 87.5, 25 → for 75: below 2 (50,25), eq 1 → (2+0.5)/4 = 62.5
ok(pAdmin.b.attempts === 4 && pAdmin.b.participants === 3 && pAdmin.b.percentile === 62.5 && pAdmin.b.rank === 2 && pAdmin.b.average_pct === 59.4, 'percentile math (admin incl. test)', pAdmin.b);
const lb = await j('/api/stats/leaderboard?exam=ibps-rrb-clerk', undefined, { ...A, 'X-Admin-Key': 'admin-test-key' });
ok(lb.b.leaderboard.map((r: any) => r.name).join(',') === 'Sita,Ravi K.,Real Person'.replace('Real Person', 'Real P.') && lb.b.leaderboard[1].you && lb.b.leaderboard[1].attempts === 2, 'leaderboard best-per-user', lb.b);
const lbPub = await j('/api/stats/leaderboard?exam=ibps-rrb-clerk'); ok(lbPub.b.leaderboard.length === 1 && lbPub.b.participants === 1, 'public leaderboard only real users', lbPub.b);
const wk = await j('/api/stats/weak-topics', undefined, A); ok(wk.b.weak[0]?.topic === 'Percentage' && wk.b.weak[0].accuracy === 30 && wk.b.sections[0]?.name === 'Reasoning', 'weak topics', wk.b.weak);
const st = await j('/api/streak', undefined, A); ok(st.b.current >= 1, 'streak', st.b);

// bookmarks
ok((await j('/api/bookmarks', { question_id: 'q1', payload: { q: 'hi' } })).s === 401, 'bookmarks need login');
await j('/api/bookmarks', { question_id: 'q1', payload: { q: 'hi' } }, A); ok((await j('/api/bookmarks', undefined, A)).b.bookmarks.length === 1, 'bookmark saved');
await j('/api/bookmarks/q1', undefined, A, 'DELETE'); ok((await j('/api/bookmarks', undefined, A)).b.bookmarks.length === 0, 'bookmark deleted');

// AI explain + cache + quota
const Q = { question_id: 'gen-123', question: { q: 'What is 20% of 50?', opts: ['10', '20', '25', '5'], ans: 0 }, language: 'te' };
const e1 = await j('/api/ai/explain', Q, A); ok(e1.s === 200 && e1.b.shortcut_trick && e1.b.step_by_step.length === 2 && !e1.b.cached && e1.b.quota.used === 1, 'explain', e1.b);
ok(lastParts[0].text.includes('Telugu'), 'language instruction sent');
const e2 = await j('/api/ai/explain', Q, A2); ok(e2.b.cached === true && calls === 1, 'second student hits DB cache (1 Gemini call)');
const e3 = await j('/api/ai/explain', { ...Q, language: 'hi' }, A); ok(!e3.b.cached && calls === 2, 'other language = new call');
const fc = await j('/api/ai/flashcards', { topic: 'Percentage', language: 'en' }, A); ok(fc.s === 200 && fc.b.added === 3 && fc.b.quota.used === 3, 'ai flashcards saved to deck', fc.b);
const over = await j('/api/ai/explain', { ...Q, question_id: 'other', question: { q: 'Other?', opts: ['1', '2'], ans: 0 } }, A); ok(over.s === 429 && over.b.code === 'quota', 'user daily quota enforced', over.b);
ok((await j('/api/ai/explain', Q, A)).b.cached === true, 'cached answers still free after quota');
const fc2 = await j('/api/ai/flashcards', { topic: 'Percentage', language: 'en' }, A2); ok(fc2.b.cached && fc2.b.added === 3, 'flashcard topic cache copies to another deck');
const due = await j('/api/flashcards/due', undefined, A); ok(due.b.counts.total === 4 && due.b.cards.length === 4, 'due cards', due.b.counts);
const rv = await j(`/api/flashcards/${due.b.cards[0].id}/review`, { grade: 'good' }, A); ok(rv.s === 200 && rv.b.card.interval_days === 1, 'review good');
ok((await j(`/api/flashcards/${due.b.cards[0].id}/review`, { grade: 'good' }, A2)).s === 404, 'cannot review others\' cards');
ok((await j('/api/flashcards/due', undefined, A)).b.counts.due === 3, 'reviewed card not due');

// guest quota by IP (cap 2) + mistake coach + doubt solver
const GG = A3; // AI now requires a signed-in account
const mc = await j('/api/ai/mistake-coach', { language: 'en', exam: 'RRB Clerk', items: [{ q: 'What is 15% of 80?', opts: ['12', '10', '14', '16'], ans: 0, chosen: 1, time_sec: 4, topic: 'Percentage', subject: 'quant' }, { q: 'Next in 2,6,12,20?', opts: ['30', '28', '32', '24'], ans: 0, chosen: null, time_sec: 0, topic: 'Series' }], avg_time_sec: 30 }, GG);
ok(mc.s === 200 && mc.b.drill.length === 6 && mc.b.drill[0].src === 'ai' && mc.b.patterns[0].type === 'speed', 'mistake coach drill in PrepNova format', mc.b);
ok(lastParts[0].text.includes('very fast and wrong') && lastParts[0].text.includes('skipped without reading'), 'deterministic timing signals sent');
const img = 'data:image/png;base64,' + Buffer.from('fakepng').toString('base64');
const ds = await j('/api/ai/doubt-solver', { text: 'help', image: img, language: 'en' }, GG); ok(ds.s === 200 && ds.b.similar_questions.length === 2 && ds.b.used_image && lastParts[0].inline_data?.mime_type === 'image/png', 'doubt solver with image', ds.b);
const gOver = await j('/api/ai/doubt-solver', { text: 'another' }, GG); await j('/api/ai/doubt-solver', { text: 'third' }, GG); const gOver2 = await j('/api/ai/doubt-solver', { text: 'fourth' }, GG); ok(gOver.s !== 401 && gOver2.s === 429, 'account quota enforced');
ok((await j('/api/ai/doubt-solver', { image: 'data:text/html;base64,AAAA' }, GG)).s === 400, 'rejects non-image');
const big = await j('/api/ai/doubt-solver', { text: 'x', image: 'data:image/png;base64,' + 'A'.repeat(5_700_000) }, GG); ok(big.s === 400, 'rejects too-large image (but accepts body)');

// AI not configured
const srv2 = makeApp(db, { core: { jwtSecret: 's' } }).listen(0); const B2 = `http://127.0.0.1:${(srv2.address() as any).port}`;
const nk = await fetch(B2 + '/api/ai/explain', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Guest-Id': 'guestCCC333' }, body: JSON.stringify({ ...Q, question_id: 'nokey', language: 'en' }) }); const nkb: any = await nk.json();
ok(nk.status === 401, 'guest explain → 401 (account required)', nkb);
const su4 = await (await fetch(B2 + '/api/auth/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'No Key', email: 'nokey@prepnova.test', password: 'secret12' }) })).json() as any;
const nk2 = await fetch(B2 + '/api/ai/explain', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + su4.token }, body: JSON.stringify({ ...Q, question_id: 'nokey', language: 'en' }) }); const nk2b: any = await nk2.json();
ok(nk2.status === 503 && nk2b.code === 'ai_not_configured', 'clear message when key missing', nk2b);
const g401 = await j('/api/ai/flashcards', { topic: 'Ratio' }, { 'X-Guest-Id': 'guestDDD444' }); ok(g401.s === 401 && /create a free account/.test(g401.b.error), 'guest flashcards AI → 401');
const c401 = await j('/ai/chat', { messages: [{ role: 'user', content: 'hi' }] }, { 'X-Guest-Id': 'guestDDD444' }); ok(c401.s === 401, 'guest /ai/chat → 401'); srv2.close();
ok((await j('/api/stats/overview')).b.accounts === 1, 'overview counts only real accounts');

srv.close(); await pg.close();
console.log(fails ? `CORE SELFTEST FAILED (${fails})` : 'CORE SELFTEST PASSED'); process.exit(fails ? 1 : 0);

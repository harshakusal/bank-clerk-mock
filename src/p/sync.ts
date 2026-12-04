/** Sends account details + finished-test summaries to the PrepNova API so the admin can see progress. Async, retried, silent on failure. */
import { API_BASE } from './api';
import { getVid, notracked, anonTrackingOn } from './track';
import { loadSummaries, type Summary, type User, type Paper } from './store';

interface Item { p: string; b: unknown; n: number }
const QK = 'lp.sq';
const load = (): Item[] => { try { return JSON.parse(localStorage.getItem(QK) || '[]'); } catch { return []; } };
const save = (q: Item[]) => { try { localStorage.setItem(QK, JSON.stringify(q.slice(-120))); } catch { /* full */ } };
let flushing = false; let delay = 15000; let timer: number | undefined;
const allowed = (uid: string) => !notracked() && (uid !== 'guest' || anonTrackingOn());

export async function flushQueue() {
  if (flushing) return; flushing = true;
  try {
    let q = load();
    while (q.length) {
      const it = q[0]; let ok = false; let drop = false;
      try { const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000); const r = await fetch(API_BASE + it.p, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(it.b), signal: ctl.signal, keepalive: true }); clearTimeout(t); ok = r.ok; if (!r.ok && r.status !== 429 && r.status < 500) drop = true; } catch { /* offline */ }
      if (ok || drop || it.n >= 12) { q = load().slice(1); save(q); delay = 15000; continue; }
      q = load(); q[0].n++; save(q); delay = Math.min(delay * 2, 600000); timer = window.setTimeout(flushQueue, delay); break;
    }
  } catch { /* silent */ } finally { flushing = false; }
}
function enqueue(p: string, b: unknown) { try { const q = load(); q.push({ p, b, n: 0 }); save(q); window.clearTimeout(timer); void flushQueue(); } catch { /* silent */ } }
export function initSync() { try { addEventListener('online', () => void flushQueue()); setTimeout(() => void flushQueue(), 2500); } catch { /* silent */ } }

export function syncUser(u: User, login: boolean) {
  if (u.id === 'guest' || !allowed(u.id)) return;
  enqueue('/a/user', { vid: getVid(), uid: u.id, name: u.name, email: u.email, goal: u.goal, createdAt: u.createdAt, login });
}
const slim = (s: Summary, challenge = false) => ({ id: s.id, at: s.at, kind: s.kind, title: s.title, examId: s.examId, level: s.level, total: s.total, attempted: s.attempted, correct: s.correct, wrong: s.wrong, skipped: s.skipped, score: s.score, max: s.max, accuracy: s.accuracy, timeSec: s.timeSec, passed: s.passed, challenge, sections: s.sections.map(({ name, total, attempted, correct, wrong, score, max, timeSec }) => ({ name, total, attempted, correct, wrong, score, max, timeSec })), topics: s.topics.slice(0, 80).map(({ subject, topic, total, attempted, correct, wrong, timeSec }) => ({ subject, topic, total, attempted, correct, wrong, timeSec })) });
const syncedKey = (uid: string) => `lp.sy.${uid}`;
const getSynced = (uid: string): string[] => { try { return JSON.parse(localStorage.getItem(syncedKey(uid)) || '[]'); } catch { return []; } };
export function syncAttempt(uid: string, s: Summary, paper?: Paper) {
  if (!allowed(uid)) return;
  enqueue('/a/attempts', { vid: getVid(), uid, attempts: [slim(s, !!paper?.meta?.challenge)] });
  try { localStorage.setItem(syncedKey(uid), JSON.stringify([...getSynced(uid), s.id].slice(-600))); } catch { /* ignore */ }
}
/** Once per session per user: send older finished tests from this device that were never synced. */
let backfilled = '';
export function backfill(uid: string) {
  if (backfilled === uid || !allowed(uid)) return; backfilled = uid;
  try {
    const done = new Set(getSynced(uid)); const todo = loadSummaries(uid).filter((s) => !done.has(s.id)).slice(-200); if (!todo.length) return;
    for (let i = 0; i < todo.length; i += 25) enqueue('/a/attempts', { vid: getVid(), uid, attempts: todo.slice(i, i + 25).map((s) => slim(s)) });
    localStorage.setItem(syncedKey(uid), JSON.stringify([...done, ...todo.map((s) => s.id)].slice(-600)));
  } catch { /* silent */ }
}

/**
 * PrepNova Cloud: real accounts (server bcrypt + JWT), cross-device sync of finished tests, live percentile & leaderboard,
 * SM-2 flashcards and the Gemini AI tutor. Works for guests too (anonymous guest id); when a guest signs up or logs in,
 * the server moves their guest data into the account. Everything degrades gracefully offline.
 */
import { clientId } from './api';
import type { Attempt, Summary, User } from './store';
import type { Q } from './core';

export const CLOUD_BASE = 'https://prepnova-core-production.up.railway.app';
export type Lang = 'en' | 'te' | 'hi';
export const LANGS: { id: Lang; label: string }[] = [{ id: 'en', label: 'English' }, { id: 'te', label: 'తెలుగు' }, { id: 'hi', label: 'हिन्दी' }];
export interface CloudUser { id: string; email: string; name: string; target_exam: string | null; language: Lang; created_at: string }
interface Session { token: string; user: CloudUser; localUid?: string }
const SK = 'lp.cloud';

export function session(): Session | null { try { const s = JSON.parse(localStorage.getItem(SK) || 'null'); return s?.token ? s : null; } catch { return null; } }
function setSession(s: Session | null) { try { if (s) localStorage.setItem(SK, JSON.stringify(s)); else localStorage.removeItem(SK); } catch { /* full */ } dispatchEvent(new Event('lp-cloud')); }
export const cloudUser = () => session()?.user ?? null;
export const guestId = () => clientId();
export function prefLang(): Lang { const l = (localStorage.getItem('lp.lang') || cloudUser()?.language || 'en') as Lang; return ['en', 'te', 'hi'].includes(l) ? l : 'en'; }
export function setPrefLang(l: Lang) { localStorage.setItem('lp.lang', l); const s = session(); if (s) { setSession({ ...s, user: { ...s.user, language: l } }); void cloud('/api/me', { language: l }).catch(() => undefined); } }

export class CloudError extends Error { constructor(msg: string, public status = 0, public code = '') { super(msg); } }
export async function cloud<T = any>(path: string, body?: unknown, opt: { method?: string; timeoutMs?: number } = {}): Promise<T> {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), opt.timeoutMs ?? 15000);
  const s = session(); const headers: Record<string, string> = { 'X-Guest-Id': guestId() };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (s) headers.Authorization = 'Bearer ' + s.token;
  try {
    const r = await fetch(CLOUD_BASE + path, { method: opt.method || (body !== undefined ? 'POST' : 'GET'), headers, body: body !== undefined ? JSON.stringify(body) : undefined, signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && s && (j as any).code === 'auth') { setSession(null); }
    if (!r.ok) throw new CloudError((j as any).error || `Server error ${r.status}`, r.status, (j as any).code || '');
    return j as T;
  } catch (e) {
    if (e instanceof CloudError) throw e;
    throw new CloudError((e as Error).name === 'AbortError' ? 'The server took too long. Check your internet and try again.' : 'You seem to be offline. Your progress is saved on this device and will sync later.', 0, 'offline');
  } finally { clearTimeout(t); }
}

// ---------------- auth ----------------
export async function cloudSignup(name: string, email: string, password: string, target?: string, localUid?: string) {
  const r = await cloud<{ token: string; user: CloudUser; migrated: { attempts: number; flashcards: number } }>('/api/auth/signup', { name, email, password, target_exam: target, language: prefLang(), guest_id: guestId() });
  setSession({ token: r.token, user: r.user, localUid }); return r;
}
export async function cloudLogin(email: string, password: string, localUid?: string) {
  const r = await cloud<{ token: string; user: CloudUser; migrated: { attempts: number; flashcards: number } }>('/api/auth/login', { email, password, guest_id: guestId() });
  setSession({ token: r.token, user: r.user, localUid }); return r;
}
export function cloudLogout() { setSession(null); }
export function linkLocal(uid: string) { const s = session(); if (s && s.localUid !== uid) setSession({ ...s, localUid: uid }); }
export async function updateProfile(p: Partial<Pick<CloudUser, 'name' | 'target_exam' | 'language'>>) { const r = await cloud<{ user: CloudUser }>('/api/me', p); const s = session(); if (s) setSession({ ...s, user: r.user }); return r.user; }

/** Local account + cloud account in one step (used by the Login / Sign-up screens). Never blocks local use when offline. */
export async function cloudAfterLocalAuth(mode: 'login' | 'register', u: User, password: string): Promise<string> {
  try {
    if (mode === 'register') {
      try { const r = await cloudSignup(u.name, u.email, password, u.goal, u.id); return r.migrated.attempts ? `Account created · ${r.migrated.attempts} guest test(s) moved to it` : 'Account created and synced'; }
      catch (e) { if ((e as CloudError).status === 409) { await cloudLogin(u.email, password, u.id); return 'Logged in to your existing PrepNova account'; } throw e; }
    }
    await cloudLogin(u.email, password, u.id); return 'Synced with your PrepNova account';
  } catch (e) { return (e as CloudError).code === 'offline' ? 'Offline — will sync later' : ''; }
}

// ---------------- attempts sync ----------------
const SYK = (k: string) => `lp.cs.${k}`;
const owner = () => session()?.user.id ?? 'g:' + guestId();
const synced = (): Set<string> => { try { return new Set(JSON.parse(localStorage.getItem(SYK(owner())) || '[]')); } catch { return new Set(); } };
const markSynced = (ids: string[]) => { try { const s = synced(); ids.forEach((i) => s.add(i)); localStorage.setItem(SYK(owner()), JSON.stringify(Array.from(s).slice(-1500))); } catch { /* full */ } };
const toServer = (s: Summary) => ({ client_id: s.id, at: s.at, exam_id: s.examId || s.key || null, title: s.title, kind: s.kind, level: s.level, total: s.total, attempted: s.attempted, correct: s.correct, wrong: s.wrong, skipped: s.skipped, score: s.score, max: s.max, accuracy: s.accuracy, time_sec: s.timeSec, sections: s.sections, topics: s.topics.map((t) => ({ subject: t.subject, topic: t.topic, total: t.total, attempted: t.attempted, correct: t.correct, wrong: t.wrong, timeSec: t.timeSec })) });
export const examKeyOf = (s: Pick<Summary, 'examId' | 'key'>) => s.examId || s.key;

export interface LiveStats { exam_id: string; level: string | null; attempts: number; participants: number; percentile: number | null; rank: number | null; average_pct: number | null; top_pct: number | null }
/** Called after every finished test. Saves to the cloud (guest or account) and returns live stats when online. */
export async function pushAttempt(a: Attempt): Promise<LiveStats | null> {
  const s = a.summary; if (!s.total) return null;
  const responses = a.paper.questions.slice(0, 250).map((q, i) => ({ question_id: q.id, subject: q.subject, topic: q.topic, chosen: a.answers[i] ?? null, correct: a.answers[i] != null && a.answers[i] === q.ans, time_sec: Math.round(a.times[i] || 0) }));
  try { const r = await cloud<{ stats: LiveStats | null }>('/api/attempts', { attempt: toServer(s), responses }); markSynced([s.id]); dispatchEvent(new Event('lp-cloud-sync')); return r.stats; } catch { return null; }
}
/** Upload every local finished test that the cloud has not seen yet (idempotent on the server). */
export async function syncAll(summaries: Summary[]): Promise<{ saved: number; pending: number }> {
  const done = synced(); const todo = summaries.filter((s) => !done.has(s.id) && s.total > 0); let saved = 0;
  for (let i = 0; i < todo.length; i += 50) { const part = todo.slice(i, i + 50); const r = await cloud<{ saved: number }>('/api/attempts/bulk', { attempts: part.map(toServer) }, { timeoutMs: 25000 }); saved += r.saved; markSynced(part.map((p) => p.id)); }
  localStorage.setItem('lp.cs.last', new Date().toISOString()); dispatchEvent(new Event('lp-cloud-sync'));
  return { saved, pending: 0 };
}
export const pendingCount = (summaries: Summary[]) => { const d = synced(); return summaries.filter((s) => !d.has(s.id) && s.total > 0).length; };
/** Tests saved in the cloud from other devices, converted to local summaries (topics/sections only; full questions stay on the device that took the test). */
export async function pullAttempts(local: Summary[]): Promise<Summary[]> {
  const r = await cloud<{ attempts: any[] }>('/api/attempts?limit=300'); const have = new Set(local.map((s) => s.id)); const out: Summary[] = [];
  for (const x of r.attempts) {
    if (have.has(x.client_id)) continue; const d = new Date(x.taken_at);
    out.push({ id: x.client_id, at: d.toISOString(), dateKey: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, kind: x.kind || 'exam', title: x.title || 'Synced test', examId: x.exam_id || undefined, key: x.exam_id || 'cloud', level: x.level || 'Moderate', total: x.total, attempted: x.attempted, correct: x.correct, wrong: x.wrong, skipped: x.skipped, score: x.score, max: x.max, accuracy: x.accuracy, timeSec: x.time_sec, sections: (x.sections || []).map((s: any) => ({ name: s.name, total: s.total || 0, attempted: s.attempted || 0, correct: s.correct || 0, wrong: s.wrong || 0, score: s.score || 0, max: s.max || 0, timeSec: s.timeSec || 0 })), topics: (x.topics || []).map((t: any) => ({ subject: t.subject, topic: t.topic, sub: t.topic, total: t.total || 0, attempted: t.attempted || 0, correct: t.correct || 0, wrong: t.wrong || 0, timeSec: t.timeSec || 0 })) });
  }
  if (out.length) markSynced(out.map((s) => s.id));
  return out;
}

// ---------------- stats ----------------
export const livePercentile = (exam: string, pct: number, level?: string) => cloud<LiveStats>(`/api/stats/percentile?exam=${encodeURIComponent(exam)}&pct=${pct.toFixed(2)}${level ? '&level=' + encodeURIComponent(level) : ''}`);
export interface LbRow { rank: number; name: string; best_pct: number; attempts: number; you: boolean }
export const leaderboard = (exam: string) => cloud<{ participants: number; attempts: number; leaderboard: LbRow[] }>(`/api/stats/leaderboard?exam=${encodeURIComponent(exam)}`);
export interface WeakTopic { subject: string; topic: string; attempted: number; correct: number; accuracy: number; avg_time_sec: number; tests: number }
export const weakTopics = () => cloud<{ weak: WeakTopic[]; topics: WeakTopic[]; sections: { name: string; attempted: number; accuracy: number; avg_time_sec: number }[] }>('/api/stats/weak-topics');
export const overview = () => cloud<{ attempts: number; learners: number; exams: number; accounts: number }>('/api/stats/overview');
export const streakInfo = () => cloud<{ current: number; best: number; active_days: number }>('/api/streak');

// ---------------- AI tutor ----------------
export interface Quota { used: number; limit: number }
export interface Explain { answer_letter: string; shortcut_trick: string; step_by_step: string[]; common_trap: string; takeaway: string; cached: boolean; quota: Quota }
export const aiExplain = (q: Q, language: Lang, mode: 'full' | 'simple' = 'full') => cloud<Explain>('/api/ai/explain', { question_id: q.id, language, mode, question: { q: q.q, opts: q.opts, ans: q.ans, passage: q.passage ? q.passage.slice(0, 2500) : q.table ? `${q.table.title}\n${q.table.columns.join(' | ')}\n${q.table.rows.map((r) => r.join(' | ')).join('\n')}`.slice(0, 2500) : undefined, exp: q.exp?.slice(0, 6), topic: q.topic, subject: q.subject } }, { timeoutMs: 70000 });
export interface Coach { summary: string; patterns: { type: string; topic: string; evidence: string; fix: string }[]; focus_topics: string[]; drill: Q[]; cached: boolean; quota: Quota }
export function coachItems(a: Attempt) {
  const items = a.paper.questions.map((q, i) => ({ q, i })).filter(({ q, i }) => a.answers[i] == null || a.answers[i] !== q.ans);
  const wrong = items.filter(({ i }) => a.answers[i] != null), skipped = items.filter(({ i }) => a.answers[i] == null && (a.times[i] || 0) > 0);
  const pick = [...wrong.slice(0, 11), ...skipped.slice(0, 15 - Math.min(11, wrong.length))].slice(0, 15);
  return pick.map(({ q, i }) => ({ q: q.q, passage: q.passage?.slice(0, 600), opts: q.opts, ans: q.ans, chosen: a.answers[i] ?? null, time_sec: Math.round(a.times[i] || 0), topic: q.topic, subject: q.subject }));
}
export const aiCoach = (a: Attempt, language: Lang, count = 8) => cloud<Coach>('/api/ai/mistake-coach', { language, count, exam: a.paper.title, avg_time_sec: a.summary.timeSec / Math.max(1, a.summary.total), items: coachItems(a) }, { timeoutMs: 90000 });
export interface Doubt { question_read: string; answer: string; shortcut_trick: string; step_by_step: string[]; common_trap: string; takeaway: string; topic: string; subject: string; similar_questions: Q[]; used_image: boolean; cached: boolean; quota: Quota }
export const aiDoubt = (text: string, image: string | null, language: Lang) => cloud<Doubt>('/api/ai/doubt-solver', { text, image: image || undefined, language }, { timeoutMs: 90000 });
export const aiStatus = () => cloud<{ enabled: boolean; quota: Quota }>('/api/ai/status');

// ---------------- flashcards ----------------
export interface Card { id: string; subject: string | null; topic: string; front: string; back: string; kind: string; ease: number; interval_days: number; reps: number; due_at: string }
export interface DeckCounts { total: number; due: number; new: number; mature: number; reviewed_24h: number }
export const dueCards = () => cloud<{ cards: Card[]; counts: DeckCounts }>('/api/flashcards/due?limit=50');
export const reviewCard = (id: string, grade: 'again' | 'hard' | 'good' | 'easy') => cloud<{ card: Card }>(`/api/flashcards/${encodeURIComponent(id)}/review`, { grade });
export const aiFlashcards = (topics: string[], language: Lang, count = 8) => cloud<{ topics: string[]; cards: Card[]; added: number; cached: boolean; quota: Quota }>('/api/ai/flashcards', { topics, language, count }, { timeoutMs: 70000 });

/** Shrink a photo before upload (max 1600px, JPEG) so it fits the server limit and uploads fast on mobile data. */
export function compressImage(file: File, max = 1600): Promise<string> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); const g = c.getContext('2d'); if (!g) return rej(new Error('Canvas not supported')); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.85)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Could not read this image. Try a JPG or PNG.')); };
    img.src = url;
  });
}

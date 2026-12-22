import type { Q, Level } from './core';
import { recordSeen } from './seen';
import { recordWrong } from './wrongq';

// ---------------- local accounts ----------------
// Accounts live only on this device (localStorage). Passwords are hashed with PBKDF2-SHA256 + per-user salt.
// To add cloud sync later, implement AuthProvider with Firebase/Supabase and swap `auth` below.
export interface User { id: string; name: string; email: string; salt: string; hash: string; createdAt: string; goal?: string; target?: string; dailyGoal: number; color: string }
export interface AuthProvider { register(name: string, email: string, password: string, goal?: string): Promise<User>; login(email: string, password: string): Promise<User>; current(): User | null; logout(): void; update(u: Partial<User>): User | null; remove(id: string): void; list(): User[] }

const UK = 'lp.users', SK = 'lp.session';
const get = <T,>(k: string, f: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : f; } catch { return f; } };
const set = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full */ } };
const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9', '#ef4444', '#14b8a6'];
const b64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf)));
async function hashPw(pw: string, salt: string): Promise<string> {
  if (!crypto?.subtle) { let h = 0; for (const c of salt + pw) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0; return 'weak' + h; }
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 120000, hash: 'SHA-256' }, key, 256);
  return b64(bits);
}
const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const auth: AuthProvider = {
  async register(name, email, password, goal) {
    const users = get<User[]>(UK, []); const e = email.trim().toLowerCase();
    if (!name.trim()) throw new Error('Please enter your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) throw new Error('Please enter a valid email.');
    if (password.length < 6) throw new Error('Password must be at least 6 characters.');
    if (users.some((u) => u.email === e)) throw new Error('An account with this email already exists on this device. Please log in.');
    const salt = rid() + rid();
    const u: User = { id: rid(), name: name.trim(), email: e, salt, hash: await hashPw(password, salt), createdAt: new Date().toISOString(), goal, dailyGoal: 10, color: COLORS[users.length % COLORS.length] };
    set(UK, [...users, u]); set(SK, u.id); return u;
  },
  async login(email, password) {
    const u = get<User[]>(UK, []).find((x) => x.email === email.trim().toLowerCase());
    if (!u || (await hashPw(password, u.salt)) !== u.hash) throw new Error('Email or password is incorrect.');
    set(SK, u.id); return u;
  },
  current() { const id = get<string | null>(SK, null); return get<User[]>(UK, []).find((u) => u.id === id) ?? null; },
  logout() { localStorage.removeItem(SK); },
  update(p) { const id = get<string | null>(SK, null); const users = get<User[]>(UK, []); const i = users.findIndex((u) => u.id === id); if (i < 0) return null; users[i] = { ...users[i], ...p }; set(UK, users); return users[i]; },
  remove(id) { set(UK, get<User[]>(UK, []).filter((u) => u.id !== id)); if (get(SK, null) === id) localStorage.removeItem(SK); Object.keys(localStorage).filter((k) => k.startsWith(`lp.u.${id}.`)).forEach((k) => localStorage.removeItem(k)); },
  list() { return get<User[]>(UK, []); },
};

// ---------------- attempts ----------------
export interface TopicStat { subject: string; topic: string; sub: string; total: number; attempted: number; correct: number; wrong: number; timeSec: number }
export interface SectionStat { name: string; total: number; attempted: number; correct: number; wrong: number; score: number; max: number; timeSec: number }
export type Kind = 'exam' | 'custom' | 'practice' | 'conquer' | 'ai' | 'daily';
export interface Summary { id: string; at: string; dateKey: string; kind: Kind; title: string; examId?: string; key: string; level: Level; total: number; attempted: number; correct: number; wrong: number; skipped: number; score: number; max: number; accuracy: number; timeSec: number; sections: SectionStat[]; topics: TopicStat[]; passed?: boolean }
export interface PaperSection { name: string; start: number; end: number; time?: number; pos: number; neg: number }
/** Real-exam metadata shown on the instruction screen and in the CBT header. */
export interface PaperMeta { examName?: string; body?: string; optCount?: 4 | 5; calc?: boolean; notes?: string[]; custom?: string; pattern?: string; challenge?: string; spec?: unknown; seenUsed?: string[]; aiNote?: string; freshness?: { total: number; fresh: number; repeated: number; cycled: number; history: boolean }; seenAll?: string[] }
export interface Paper { id: string; title: string; kind: Kind; examId?: string; key: string; level: Level; sections: PaperSection[]; questions: Q[]; minutes: number; sectional: boolean; practice: boolean; createdAt: string; topicKey?: string; meta?: PaperMeta }
export interface Attempt { summary: Summary; paper: Paper; answers: (number | null)[]; times: number[]; marked: boolean[] }

const uk = (uid: string, k: string) => `lp.u.${uid}.${k}`;
export const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const loadSummaries = (uid: string) => get<Summary[]>(uk(uid, 'sum'), []);
function saveSummaries(uid: string, s: Summary[]) { set(uk(uid, 'sum'), s.slice(-600)); }

// tiny IndexedDB wrapper for full attempts (questions + answers)
const DB = 'lp-db';
function db(): Promise<IDBDatabase> { return new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('attempts'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function idbPut(key: string, val: unknown) { try { const d = await db(); await new Promise<void>((res, rej) => { const t = d.transaction('attempts', 'readwrite'); t.objectStore('attempts').put(val, key); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }); } catch { set('lp.fallback.' + key, val); } }
export async function loadAttempt(uid: string, id: string): Promise<Attempt | null> { try { const d = await db(); return await new Promise((res) => { const r = d.transaction('attempts').objectStore('attempts').get(`${uid}:${id}`); r.onsuccess = () => res((r.result as Attempt) ?? get<Attempt | null>(`lp.fallback.${uid}:${id}`, null)); r.onerror = () => res(null); }); } catch { return get<Attempt | null>(`lp.fallback.${uid}:${id}`, null); } }
export async function saveAttempt(uid: string, a: Attempt) {
  const s = loadSummaries(uid).filter((x) => x.id !== a.summary.id); s.push(a.summary); saveSummaries(uid, s);
  await idbPut(`${uid}:${a.summary.id}`, a);
  void import('./cloud').then((m) => m.pushAttempt(a)).catch(() => undefined); // cloud sync (guest or account), silent offline
  recordSeen(uid, a.paper.questions);
  recordWrong(uid, a);
  if (a.summary.kind === 'conquer' && a.paper.topicKey) { const m = loadMastery(uid); const cur = m[a.paper.topicKey] || { conquered: false, best: 0 }; cur.best = Math.max(cur.best, a.summary.accuracy); if (a.summary.passed) { cur.conquered = true; cur.at = a.summary.at; } m[a.paper.topicKey] = cur; set(uk(uid, 'mastery'), m); }
}
/** Guest → account on this device: copy local summaries, progress and full attempts (IndexedDB) to the new profile. */
export async function migrateLocal(from: string, to: string) {
  if (from === to || loadSummaries(to).length) return 0;
  Object.keys(localStorage).filter((k) => k.startsWith(`lp.u.${from}.`)).forEach((k) => { const v = localStorage.getItem(k); if (v != null) localStorage.setItem(k.replace(`lp.u.${from}.`, `lp.u.${to}.`), v); });
  let n = 0;
  for (const s of loadSummaries(from)) { const a = await loadAttempt(from, s.id); if (a) { await idbPut(`${to}:${s.id}`, a); n++; } }
  return n;
}
export const loadSeen = (uid: string) => new Set(get<string[]>(uk(uid, 'seen'), []));
export interface MasteryRec { conquered: boolean; best: number; at?: string }
export const loadMastery = (uid: string) => get<Record<string, MasteryRec>>(uk(uid, 'mastery'), {});

export interface TopicProgress { key: string; subject: string; topic: string; attempted: number; correct: number; accuracy: number; conquered: boolean; best: number; level: number; label: string; avgTime: number }
export const MASTERY_LABELS = ['Not started', 'Beginner', 'Learning', 'Skilled', 'Proficient', 'Mastered'];
export function topicProgress(uid: string): TopicProgress[] {
  const m = loadMastery(uid); const agg: Record<string, TopicProgress> = {};
  for (const s of loadSummaries(uid)) for (const t of s.topics) {
    const k = `${t.subject}/${t.topic}`; const a = (agg[k] ||= { key: k, subject: t.subject, topic: t.topic, attempted: 0, correct: 0, accuracy: 0, conquered: false, best: 0, level: 0, label: '', avgTime: 0 });
    a.attempted += t.attempted; a.correct += t.correct; a.avgTime += t.timeSec;
  }
  for (const k of Object.keys(m)) { const [subject, ...rest] = k.split('/'); agg[k] ||= { key: k, subject, topic: rest.join('/'), attempted: 0, correct: 0, accuracy: 0, conquered: false, best: 0, level: 0, label: '', avgTime: 0 }; }
  return Object.values(agg).map((a) => {
    const acc = a.attempted ? (a.correct / a.attempted) * 100 : 0; const mr = m[a.key];
    let level = a.attempted === 0 ? 0 : acc < 40 ? 1 : acc < 60 ? 2 : acc < 75 ? 3 : 4; if (a.attempted < 8 && level > 2) level = 2;
    if (mr?.conquered) level = 5;
    return { ...a, accuracy: acc, conquered: !!mr?.conquered, best: mr?.best ?? 0, level, label: MASTERY_LABELS[level], avgTime: a.attempted ? a.avgTime / a.attempted : 0 };
  });
}

export function streak(uid: string): { current: number; best: number; days: Record<string, number> } {
  const days: Record<string, number> = {};
  for (const s of loadSummaries(uid)) days[s.dateKey] = (days[s.dateKey] || 0) + 1;
  for (const k of Object.keys(loadSkills(uid))) for (const e of loadSkills(uid)[k as SkillKind] || []) { const dk = todayKey(new Date(e.at)); days[dk] = (days[dk] || 0) + 1; }
  let cur = 0; const d = new Date(); if (!days[todayKey(d)]) d.setDate(d.getDate() - 1);
  while (days[todayKey(d)]) { cur++; d.setDate(d.getDate() - 1); }
  const keys = Object.keys(days).sort(); let best = 0, run = 0, prev: Date | null = null;
  for (const k of keys) { const dt = new Date(k + 'T00:00:00'); run = prev && (dt.getTime() - prev.getTime()) / 864e5 === 1 ? run + 1 : 1; best = Math.max(best, run); prev = dt; }
  return { current: cur, best, days };
}

// ---------------- skills ----------------
export type SkillKind = 'typing' | 'reading' | 'writing' | 'speaking' | 'vocab' | 'ca' | 'comm';
export interface SkillEntry { at: string; score: number; detail?: Record<string, number | string> }
export const loadSkills = (uid: string) => get<Partial<Record<SkillKind, SkillEntry[]>>>(uk(uid, 'skills'), {});
export function addSkill(uid: string, kind: SkillKind, e: SkillEntry) { const s = loadSkills(uid); s[kind] = [...(s[kind] || []), e].slice(-300); set(uk(uid, 'skills'), s); }

// ---------------- settings ----------------
export interface Settings { theme: 'light' | 'dark'; aiProvider: 'pollinations' | 'openai' | 'gemini'; aiKey?: string; aiModel?: string; fontScale: number }
export const loadSettings = (): Settings => ({ theme: matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light', aiProvider: 'pollinations', fontScale: 1, ...get<Partial<Settings>>('lp.settings', {}) });
export const saveSettings = (s: Settings) => set('lp.settings', s);

export function exportData(uid: string): string {
  const out: Record<string, unknown> = {}; Object.keys(localStorage).filter((k) => k.startsWith(`lp.u.${uid}.`)).forEach((k) => (out[k.replace(`lp.u.${uid}.`, '')] = get(k, null)));
  return JSON.stringify({ app: 'prepverse', version: 1, exportedAt: new Date().toISOString(), data: out }, null, 2);
}
export function importData(uid: string, text: string) { const j = JSON.parse(text); if (!j?.data) throw new Error('Not a backup file.'); for (const [k, v] of Object.entries(j.data)) set(uk(uid, k), v); }
export const GUEST: User = { id: 'guest', name: 'Guest', email: '', salt: '', hash: '', createdAt: new Date().toISOString(), dailyGoal: 10, color: '#64748b' };

// ---------- Revision list (bookmarked questions), stored only on this device ----------
const bmKey = (uid: string) => `lp.u.${uid}.bm`;
export function loadBookmarks(uid: string): Q[] { try { const a = JSON.parse(localStorage.getItem(bmKey(uid)) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } }
export function isBookmarked(uid: string, id: string): boolean { return loadBookmarks(uid).some((q) => q.id === id); }
/** Adds or removes a question; returns true when it is now saved. */
export function toggleBookmark(uid: string, q: Q): boolean {
  const all = loadBookmarks(uid); const i = all.findIndex((x) => x.id === q.id); let saved: boolean;
  if (i >= 0) { all.splice(i, 1); saved = false; } else { all.unshift(q); saved = true; }
  try { localStorage.setItem(bmKey(uid), JSON.stringify(all.slice(0, 300))); } catch { /* storage full */ }
  dispatchEvent(new Event('lp-bm')); return saved;
}

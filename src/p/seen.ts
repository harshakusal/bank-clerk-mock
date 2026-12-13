import type { Q } from './core';
import { hashStr } from './core';

/** Content fingerprint of a question: normalised stem + passage/table + the correct option text.
 *  Catches the same question served with different distractors or a different id (e.g. bank-engine vs generator),
 *  while keeping genuinely different questions that share a generic stem ("Choose the correctly spelt word."). */
export function qfp(q: Pick<Q, 'q' | 'passage' | 'table' | 'opts' | 'ans'>): string {
  const norm = (s: string) => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const raw = norm(q.q) + '\u0001' + norm(q.passage || '') + '\u0001' + (q.table ? JSON.stringify(q.table) : '') + '\u0001' + norm(q.opts?.[q.ans] ?? '');
  return 'f' + (hashStr(raw) >>> 0).toString(36);
}
/** Registry keys for a question: its id and its content fingerprint. */
export const keysOf = (q: Q): string[] => [q.id, qfp(q)];

export const SEEN_CAP = 20000;
type Entry = [string, number]; // [key, last-served timestamp]
const RK = (uid: string) => `lp.u.${uid}.seenreg`;
const OLD = (uid: string) => `lp.u.${uid}.seen`;
function rd<T>(k: string, f: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : f; } catch { return f; } }

/** Seen Question Registry (oldest first). Migrates the legacy id-only list on first read. */
export function loadRegistry(uid: string): Entry[] {
  let reg = rd<Entry[] | null>(RK(uid), null);
  if (!Array.isArray(reg)) {
    const old = rd<string[]>(OLD(uid), []); const t0 = Date.now() - old.length;
    reg = Array.isArray(old) ? old.map((id, i) => [id, t0 + i] as Entry) : [];
    try { localStorage.setItem(RK(uid), JSON.stringify(reg)); } catch { /* full */ }
  }
  return reg;
}
/** Keys in LRU order (oldest first), for the paper generator. */
export const registryKeys = (uid: string): string[] => loadRegistry(uid).map((e) => e[0]);
export function seenCount(uid: string): number { return loadRegistry(uid).filter((e) => e[0].startsWith('f')).length; }
/** Record served questions (moves re-served keys to the newest end). FIFO cap keeps storage bounded. */
export function recordSeen(uid: string, qs: Q[]) {
  if (!qs.length) return;
  const reg = loadRegistry(uid); const now = Date.now(); const fresh = new Set<string>();
  qs.forEach((q) => keysOf(q).forEach((k) => fresh.add(k)));
  const kept = reg.filter((e) => !fresh.has(e[0])); let i = 0;
  fresh.forEach((k) => kept.push([k, now + i++ * 0.001]));
  const out = kept.length > SEEN_CAP ? kept.slice(kept.length - SEEN_CAP) : kept;
  try { localStorage.setItem(RK(uid), JSON.stringify(out)); } catch { try { localStorage.setItem(RK(uid), JSON.stringify(out.slice(Math.floor(out.length / 4)))); } catch { /* full */ } }
}
export function resetRegistry(uid: string) { try { localStorage.removeItem(RK(uid)); localStorage.removeItem(OLD(uid)); } catch { /* ignore */ } localStorage.setItem(RK(uid), '[]'); }

// ---------- fixed test-series papers (same paper every time it is reopened) ----------
const SK = (uid: string, key: string) => `lp.u.${uid}.series.${key}`;
export function loadSeriesPaper<T>(uid: string, key: string): T | null { return rd<T | null>(SK(uid, key), null); }
export function saveSeriesPaper(uid: string, key: string, p: unknown) { try { localStorage.setItem(SK(uid, key), JSON.stringify(p)); } catch { /* full: series paper will be rebuilt */ } }

// ---------- Saved Question Types (per user, this device) ----------
export interface SavedType { key: string; subject: string; topic: string; sub: string; label: string; at: string }
const TK = (uid: string) => `lp.u.${uid}.qtypes`;
export function typeOf(q: Pick<Q, 'subject' | 'topic' | 'sub'>): SavedType {
  const sub = q.sub && q.sub !== q.topic ? q.sub : '';
  return { key: `${q.subject}|${q.topic}|${sub}`, subject: q.subject, topic: q.topic, sub, label: sub || q.topic, at: new Date().toISOString() };
}
export function loadSavedTypes(uid: string): SavedType[] { const a = rd<SavedType[]>(TK(uid), []); return Array.isArray(a) ? a : []; }
export function isTypeSaved(uid: string, q: Pick<Q, 'subject' | 'topic' | 'sub'>): boolean { const k = typeOf(q).key; return loadSavedTypes(uid).some((t) => t.key === k); }
/** Adds or removes the question's type; returns true when it is now saved. */
export function toggleSavedType(uid: string, q: Pick<Q, 'subject' | 'topic' | 'sub'>): boolean {
  const all = loadSavedTypes(uid); const t = typeOf(q); const i = all.findIndex((x) => x.key === t.key); let saved: boolean;
  if (i >= 0) { all.splice(i, 1); saved = false; } else { all.unshift(t); saved = true; }
  try { localStorage.setItem(TK(uid), JSON.stringify(all.slice(0, 200))); } catch { /* full */ }
  dispatchEvent(new Event('lp-qtypes')); return saved;
}
export function removeSavedType(uid: string, key: string) { try { localStorage.setItem(TK(uid), JSON.stringify(loadSavedTypes(uid).filter((t) => t.key !== key))); } catch { /* ignore */ } dispatchEvent(new Event('lp-qtypes')); }

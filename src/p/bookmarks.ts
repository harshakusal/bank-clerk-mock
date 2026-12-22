// Question Bookmarks ("Saved Bookmarks"), stored per profile on this device in localStorage (prepnova_bookmarks_v1).
// Older bookmarks saved to the per-profile Revision list (lp.u.<uid>.bm) are merged in, and every change is mirrored back
// so the Revision list page keeps showing the same saved questions.
import type { Q } from './core';

export const BOOKMARKS_KEY = 'prepnova_bookmarks_v1';
export const BM_EVENT = 'lp-bm';
const MAX = 300;
type Store = Record<string, Q[]>;
const legacyKey = (uid: string) => `lp.u.${uid}.bm`;

const ok = (q: unknown): q is Q => !!q && typeof q === 'object' && typeof (q as Q).id === 'string' && Array.isArray((q as Q).opts);
function readAll(): Store { try { const v = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v as Store : {}; } catch { return {}; } }
function legacy(uid: string): Q[] { try { const a = JSON.parse(localStorage.getItem(legacyKey(uid)) || '[]'); return Array.isArray(a) ? a.filter(ok) : []; } catch { return []; } }

export function loadBookmarks(uid: string): Q[] {
  const cur = readAll()[uid]; const list = Array.isArray(cur) ? cur.filter(ok) : [];
  const ids = new Set(list.map((q) => q.id));
  const extra = legacy(uid).filter((q) => !ids.has(q.id));
  return extra.length ? [...list, ...extra].slice(0, MAX) : list;
}
export function isBookmarked(uid: string, id: string): boolean { return loadBookmarks(uid).some((q) => q.id === id); }

function save(uid: string, list: Q[]) {
  const next = list.slice(0, MAX);
  try { const all = readAll(); all[uid] = next; localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(all)); } catch { /* storage full */ }
  try { localStorage.setItem(legacyKey(uid), JSON.stringify(next)); } catch { /* storage full */ }
  dispatchEvent(new Event(BM_EVENT));
}
/** Adds or removes a question; returns true when it is now saved. */
export function toggleBookmark(uid: string, q: Q): boolean {
  const all = loadBookmarks(uid); const i = all.findIndex((x) => x.id === q.id); let saved: boolean;
  if (i >= 0) { all.splice(i, 1); saved = false; } else { all.unshift(q); saved = true; }
  save(uid, all); return saved;
}
export function removeBookmark(uid: string, id: string) { save(uid, loadBookmarks(uid).filter((q) => q.id !== id)); }
export function clearBookmarks(uid: string) { save(uid, []); }

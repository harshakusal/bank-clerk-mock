// Daily Study Streak: per-profile streak kept in localStorage (prepnova_streak_v1).
// A day counts when the student submits any mock, practice set or 10-minute quick quiz (local calendar date, YYYY-MM-DD).
export const STREAK_KEY = 'prepnova_streak_v1';
export const STREAK_EVENT = 'pn-streak';

export interface Streak { current: number; longest: number; lastDate: string; total: number }
type Store = Record<string, Streak>;

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function shiftDay(key: string, delta: number): string { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + delta)); }

function readAll(): Store { try { const v = JSON.parse(localStorage.getItem(STREAK_KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v as Store : {}; } catch { return {}; } }
const EMPTY: Streak = { current: 0, longest: 0, lastDate: '', total: 0 };

/** Stored streak with the current streak reset to 0 once a full day has been missed. */
export function loadStreak(uid: string): Streak {
  const s = { ...EMPTY, ...(readAll()[uid] || {}) };
  const today = dayKey();
  if (s.lastDate && s.lastDate !== today && s.lastDate !== shiftDay(today, -1)) s.current = 0;
  return s;
}
/** True when the student has already practised today. */
export const practisedToday = (uid: string) => (readAll()[uid]?.lastDate || '') === dayKey();

/** Call once per submitted mock / quiz. Never throws (must not break submission). */
export function recordStreak(uid: string): Streak {
  try {
    const all = readAll(); const prev = { ...EMPTY, ...(all[uid] || {}) }; const today = dayKey();
    let current: number;
    if (prev.lastDate === today) current = Math.max(1, prev.current);
    else if (prev.lastDate === shiftDay(today, -1)) current = prev.current + 1;
    else current = 1;
    const next: Streak = { current, longest: Math.max(prev.longest || 0, current), lastDate: today, total: (prev.total || 0) + 1 };
    all[uid] = next; localStorage.setItem(STREAK_KEY, JSON.stringify(all));
    dispatchEvent(new Event(STREAK_EVENT));
    return next;
  } catch { return loadStreak(uid); }
}

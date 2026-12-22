// "Re-Attempt Wrong Questions": collects wrong + skipped questions from an attempt and keeps a
// per-profile notebook of recent wrong questions in localStorage (prepnova_wrong_questions_v1).
import type { Q } from './core';
import type { Attempt, Paper } from './store';

export const WRONG_KEY = 'prepnova_wrong_questions_v1';
const MAX = 300;

export interface WrongItem { q: Q; title: string; examId?: string; at: string; status: 'wrong' | 'skipped' }
type Store = Record<string, WrongItem[]>;

function readAll(): Store { try { const v = JSON.parse(localStorage.getItem(WRONG_KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v as Store : {}; } catch { return {}; } }
export function loadWrong(uid: string): WrongItem[] { const a = readAll()[uid]; return Array.isArray(a) ? a.filter((x) => x && x.q && Array.isArray(x.q.opts)) : []; }
function writeAll(s: Store) { try { localStorage.setItem(WRONG_KEY, JSON.stringify(s)); } catch { /* storage full */ } dispatchEvent(new Event('pn-wrong')); }

export const isMiss = (a: Attempt, i: number) => a.answers[i] == null || a.answers[i] !== a.paper.questions[i].ans;
export function missedIndices(a: Attempt): number[] { const out: number[] = []; a.paper.questions.forEach((_, i) => { if (isMiss(a, i)) out.push(i); }); return out; }

/** After an attempt: add its wrong/skipped questions, and drop questions the student has now answered correctly. */
export function recordWrong(uid: string, a: Attempt) {
  try {
    const all = readAll(); const list = loadWrong(uid);
    const byId = new Map(list.map((x) => [x.q.id, x]));
    a.paper.questions.forEach((q, i) => {
      if (isMiss(a, i)) { byId.delete(q.id); byId.set(q.id, { q, title: a.paper.title, examId: a.paper.examId, at: a.summary.at, status: a.answers[i] == null ? 'skipped' : 'wrong' }); }
      else byId.delete(q.id);
    });
    const next = Array.from(byId.values()).slice(-MAX);
    all[uid] = next; writeAll(all);
  } catch { /* never break submission */ }
}
export function clearWrong(uid: string) { const all = readAll(); delete all[uid]; writeAll(all); }
export function removeWrong(uid: string, ids: string[]) { const all = readAll(); const rm = new Set(ids); all[uid] = loadWrong(uid).filter((x) => !rm.has(x.q.id)); writeAll(all); }

/** Build a practice-mode drill paper from the given questions (answers start empty in the CBT player). */
export function wrongPaper(qs: Q[], title: string, examId?: string): Paper {
  const seen = new Set<string>(); const questions = qs.filter((q) => q && !seen.has(q.id) && seen.add(q.id)).map((q) => ({ ...q, group: undefined }));
  const n = questions.length;
  const id = 'wq' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return {
    id, title, kind: 'practice', examId, key: 'wrong:' + (examId || 'mixed'), level: 'Moderate',
    sections: [{ name: 'Wrong & skipped questions', start: 0, end: n, pos: 1, neg: 0 }],
    questions, minutes: Math.max(5, Math.ceil(n * 1.5)), sectional: false, practice: true, createdAt: new Date().toISOString(),
    meta: { examName: title },
  };
}

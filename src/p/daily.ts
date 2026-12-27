// "Today's practice": a 10-question daily set built from the student's own history.
// A few past wrong answers (wrongq.ts) + fresh questions from the weakest topics (topicProgress).
// With no history yet, it uses the most recently taken or saved exam, or asks the student to pick one.
// No AI and no backend: everything comes from the local question bank through the normal paper builder.
import type { Q } from './core';
import { hashStr } from './core';
import type { Filter } from './bank';
import type { BuildSpec } from './paper';
import { loadSummaries, topicProgress, todayKey, type Attempt, type Summary } from './store';
import { loadWrong, missedIndices } from './wrongq';
import { EXAMS, examById, type Exam } from './exams';
import { loadStudyPlan } from './studyPlan';
import { loadMyExams } from './myexams';
import { getState, sortForState } from './states';

export const DAILY_N = 10;
export const DAILY_KEY = 'daily:practice';
export const MISTAKES_KEY = 'mistakes:practice';
const WRONG_SHARE = 4; // "a few" past mistakes; the rest comes from weak topics
const MIXED: Filter[] = [{ subject: 'quant' }, { subject: 'reasoning' }, { subject: 'english' }, { subject: 'gk' }];

export interface ExamRef { id: string; name: string; from: Filter[]; why: 'taken' | 'saved' }

export type DailyPlan =
  | { mode: 'history'; wrong: Q[]; from: Filter[]; weakTopics: string[] }
  | { mode: 'exam'; exam: ExamRef }
  | { mode: 'pick'; choices: Exam[] };

const uniqFilters = (fs: Filter[]) => { const seen = new Set<string>(); return fs.filter((f) => { const k = JSON.stringify([f.subject, f.topics || [], f.subs || []]); return !seen.has(k) && seen.add(k); }); };
const examFilters = (e: Exam) => uniqFilters(e.sections.flatMap((s) => s.from));

/** Weakest topics, same rule as the Dashboard "Focus topics" card, widened when too few topics qualify. */
export function weakestTopics(uid: string): { subject: string; topic: string }[] {
  const prog = topicProgress(uid);
  let weak = prog.filter((p) => p.attempted >= 3 && !p.conquered).sort((a, b) => a.accuracy - b.accuracy);
  if (weak.length < 2) weak = prog.filter((p) => p.attempted >= 1 && !p.conquered).sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted);
  return weak.slice(0, 4).map((p) => ({ subject: p.subject, topic: p.topic }));
}

/** Most recently taken exam (from attempts), else a saved one (unfinished test, exam countdown, custom exam). */
export function recentExam(uid: string): ExamRef | null {
  const sums = loadSummaries(uid);
  for (let i = sums.length - 1; i >= 0; i--) { const e = sums[i].examId ? examById(sums[i].examId!) : undefined; if (e) return { id: e.id, name: e.short, from: examFilters(e), why: 'taken' }; }
  try { const ip = JSON.parse(localStorage.getItem(`lp.u.${uid}.inprogress`) || 'null'); const e = ip?.paper?.examId ? examById(ip.paper.examId) : undefined; if (e) return { id: e.id, name: e.short, from: examFilters(e), why: 'saved' }; } catch { /* ignore */ }
  const plan = loadStudyPlan(); const pe = plan?.examId ? examById(plan.examId) : undefined;
  if (pe) return { id: pe.id, name: pe.short, from: examFilters(pe), why: 'saved' };
  const mine = loadMyExams(uid).slice().sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))[0];
  const mf = mine ? uniqFilters(mine.sections.flatMap((s) => s.topics || []).filter((f) => f && f.subject)) : [];
  if (mine && mf.length) return { id: mine.id, name: mine.name, from: mf, why: 'saved' };
  return null;
}

export function pickChoices(): Exam[] {
  const pop = EXAMS.filter((e) => e.popular); const rest = EXAMS.filter((e) => !e.popular);
  // Chosen state first: that state's exams, then generic state-level mocks, then national, then other states.
  return sortForState([...pop, ...rest], getState()).slice(0, 40);
}

export function dailyPlan(uid: string): DailyPlan {
  const sums = loadSummaries(uid); const wrongAll = loadWrong(uid);
  if (sums.length || wrongAll.length) {
    const wrong = wrongAll.slice(-WRONG_SHARE).reverse().map((x) => ({ ...x.q, group: undefined }));
    const weak = weakestTopics(uid);
    let from: Filter[] = weak.map((w) => ({ subject: w.subject, topics: [w.topic] }));
    if (!from.length) from = uniqFilters(wrongAll.slice(-10).map((x) => ({ subject: x.q.subject, topics: [x.q.topic] })));
    if (!from.length) { const ex = recentExam(uid); from = ex ? ex.from : MIXED; }
    return { mode: 'history', wrong, from, weakTopics: weak.map((w) => w.topic) };
  }
  const ex = recentExam(uid);
  if (ex) return { mode: 'exam', exam: ex };
  return { mode: 'pick', choices: pickChoices() };
}

function practiceSpec(title: string, key: string, count: number, from: Filter[], extra: Q[], seed: number, examId?: string): Omit<BuildSpec, 'seen'> & { seed: number } {
  return {
    title, kind: 'practice', examId, key, level: 'Moderate', seed, minutes: Math.max(5, Math.ceil(count * 1.5)), sectional: false, practice: true,
    sections: [{ name: title, count, from, pos: 1, neg: 0, extra: extra.length ? extra : undefined }],
    meta: { examName: title },
  };
}

/** Today's set. The seed is fixed per student and day, so reopening it gives the same questions. */
export function dailySpec(uid: string, plan: DailyPlan, pickedExamId?: string): (Omit<BuildSpec, 'seen'> & { seed: number }) | null {
  const day = todayKey(); const seed = hashStr(`daily|${uid}|${day}`) >>> 0;
  // Pass the most recent exam id so the exam's state-GK scoping applies to the fresh questions (past mistakes are kept as they are).
  if (plan.mode === 'history') { const recent = recentExam(uid); return practiceSpec("Today's practice", DAILY_KEY, DAILY_N, plan.from, plan.wrong, seed, recent && examById(recent.id) ? recent.id : undefined); }
  const ex = plan.mode === 'exam' ? plan.exam : (() => { const e = pickedExamId ? examById(pickedExamId) : undefined; return e ? { id: e.id, name: e.short, from: examFilters(e), why: 'saved' as const } : null; })();
  if (!ex) return null;
  return practiceSpec(`Today's practice · ${ex.name}`, DAILY_KEY, DAILY_N, ex.from, [], seed, examById(ex.id)?.id);
}

/** Today's completed daily set, if any (summaries are saved on submit). */
export function dailyDoneToday(uid: string): Summary | undefined {
  const day = todayKey();
  return loadSummaries(uid).filter((s) => s.key === DAILY_KEY && s.dateKey === day).slice(-1)[0];
}

/** Report page: the questions missed in this test + similar questions from the same topics (short set, up to 10). */
export function mistakesSpec(a: Attempt): (Omit<BuildSpec, 'seen'> & { seed: number }) | null {
  const idx = missedIndices(a); if (!idx.length) return null;
  const missed = idx.map((i) => ({ ...a.paper.questions[i], group: undefined }));
  const keep = missed.slice(0, 6);
  const count = Math.min(DAILY_N, Math.max(keep.length + 2, Math.min(DAILY_N, keep.length * 2)));
  const from = uniqFilters(missed.map((q) => ({ subject: q.subject, topics: [q.topic] })));
  return practiceSpec('Practise these mistakes · ' + a.paper.title, MISTAKES_KEY, count, from, keep, hashStr('mistakes|' + a.summary.id + '|' + Date.now()) >>> 0, a.paper.examId);
}

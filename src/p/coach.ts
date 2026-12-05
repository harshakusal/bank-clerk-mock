/** Personal coach: a daily plan built only from the student's real attempts + their target exam and date. No AI needed; AI only explains "why". */
import { loadSummaries, topicProgress, type TopicProgress } from './store';
import { EXAMS, type Exam } from './exams';
import { subjectName } from './bank';
import { loadCoach } from './aictx';

export interface PlanTask { id: string; kind: 'diagnose' | 'learn' | 'practice' | 'mock' | 'revise'; title: string; detail: string; mins: number; href: string; why: string }
export interface CoachData { exam?: Exam; date?: string; daysLeft: number | null; attempts: number; weak: TopicProgress[]; strong: TopicProgress[]; tasks: PlanTask[]; totalMins: number }

const examSubjects = (e?: Exam) => new Set((e?.sections || []).flatMap((s) => s.from.map((f) => f.subject)));
export function daysUntil(date?: string): number | null {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const t = new Date(date + 'T00:00:00'); const now = new Date(); now.setHours(0, 0, 0, 0);
  return Math.round((+t - +now) / 86400000);
}

export function coachData(uid: string, goal?: string): CoachData {
  const cfg = loadCoach(uid); const sums = loadSummaries(uid);
  const exam = EXAMS.find((e) => e.id === cfg.examId) || (goal ? EXAMS.find((e) => e.cat === goal && e.popular) || EXAMS.find((e) => e.cat === goal) : undefined);
  const dl = daysUntil(cfg.date); const subs = examSubjects(exam);
  const prog = topicProgress(uid).filter((p) => p.attempted >= 3);
  const inExam = (p: TopicProgress) => !subs.size || subs.has(p.subject);
  const weak = prog.filter((p) => !p.conquered && p.accuracy < 70).sort((a, b) => (inExam(b) ? 1 : 0) - (inExam(a) ? 1 : 0) || a.accuracy - b.accuracy).slice(0, 6);
  const strong = prog.filter((p) => p.accuracy >= 80).sort((a, b) => b.accuracy - a.accuracy).slice(0, 3);
  const tasks: PlanTask[] = []; const ename = exam?.short || exam?.name || 'your exam';
  const urgent = dl != null && dl >= 0 && dl <= 14;
  const tHref = (p: TopicProgress, tab: string) => `#/topic/${p.subject}/${encodeURIComponent(p.topic)}?tab=${tab}`;
  if (!sums.length) {
    tasks.push({ id: 'diag', kind: 'diagnose', title: `Take a short diagnostic test${exam ? ` for ${ename}` : ''}`, detail: 'A mini mock (about 15–20 minutes) so the coach can find your weak topics.', mins: 20, href: exam ? `#/exam/${exam.id}` : '#/exams', why: 'You have no attempts yet, so there is no real data to plan from. One short test gives your first weak-topic list.' });
    tasks.push({ id: 'learn0', kind: 'learn', title: 'Read one lesson you find hardest', detail: 'Pick any topic in Learn and go through the methods and worked examples.', mins: 20, href: '#/learn', why: 'Starting with your hardest topic builds confidence fastest.' });
  } else {
    const w1 = weak[0], w2 = weak[1];
    if (w1) {
      tasks.push({ id: 'learn1', kind: 'learn', title: `Learn: ${w1.topic}`, detail: `${subjectName(w1.subject)} · your accuracy ${Math.round(w1.accuracy)}% over ${w1.attempted} questions. Read the methods and worked examples.`, mins: urgent ? 15 : 25, href: tHref(w1, 'learn'), why: `${w1.topic} is your weakest topic with enough data (${Math.round(w1.accuracy)}% accuracy).` });
      tasks.push({ id: 'prac1', kind: 'practice', title: `Practise: ${w1.topic} (Easy → Hard)`, detail: 'Two graded sets with instant feedback; redo every wrong one without looking.', mins: 25, href: tHref(w1, 'practice'), why: `Practising right after learning fixes the method before it fades. Target ≥ 80% on ${w1.topic}.` });
    }
    if (w2) tasks.push({ id: 'prac2', kind: 'practice', title: `Practise: ${w2.topic}`, detail: `${subjectName(w2.subject)} · accuracy ${Math.round(w2.accuracy)}%. One set, then check the solutions.`, mins: 20, href: tHref(w2, 'practice'), why: `${w2.topic} is your next weakest topic (${Math.round(w2.accuracy)}%).` });
    if (!w1) tasks.push({ id: 'stretch', kind: 'practice', title: 'Stretch yourself: a Hard custom test', detail: 'No weak topics with enough data — try a Hard level test on mixed topics.', mins: 25, href: '#/build', why: 'All your practised topics are at 70%+ accuracy, so harder questions are the next step.' });
    const mockDay = urgent || new Date().getDay() === 0 || sums.length % 4 === 0;
    if (mockDay) tasks.push({ id: 'mock', kind: 'mock', title: `Full mock${exam ? `: ${ename}` : ''}`, detail: 'Write it in one sitting, then review every mistake for as long as you wrote it.', mins: exam ? Math.min(180, exam.minutes) : 60, href: exam ? `#/exam/${exam.id}` : '#/exams', why: urgent ? `Your exam is ${dl} day${dl === 1 ? '' : 's'} away — full mocks now build speed and stamina.` : 'A full mock every few days shows if practice is turning into marks.' });
    else tasks.push({ id: 'rev', kind: 'revise', title: 'Revise your mistakes', detail: 'Open your last report → Solutions → Wrong, and redo each question.', mins: 15, href: `#/report/${sums[sums.length - 1].id}`, why: 'Most marks are lost by repeating the same mistakes; re-solving wrong answers is the fastest fix.' });
  }
  return { exam, date: cfg.date, daysLeft: dl, attempts: sums.length, weak, strong, tasks, totalMins: tasks.reduce((a, t) => a + t.mins, 0) };
}

/** Plain-text summary for the AI study-plan prompt (only real data). */
export function coachSummary(c: CoachData): string {
  const lines = [`Target exam: ${c.exam ? `${c.exam.name} (${c.exam.minutes} min; sections: ${c.exam.sections.map((s) => `${s.name} ${s.count}Q`).join(', ')})` : 'not set'}`,
    `Exam date: ${c.date ? `${c.date} (${c.daysLeft} days left)` : 'not set'}`, `Tests taken so far: ${c.attempts}`,
    `Weak topics (accuracy): ${c.weak.length ? c.weak.map((w) => `${w.topic} [${subjectName(w.subject)}] ${Math.round(w.accuracy)}% of ${w.attempted}`).join('; ') : 'none with enough data yet'}`,
    `Strong topics: ${c.strong.length ? c.strong.map((w) => `${w.topic} ${Math.round(w.accuracy)}%`).join('; ') : 'none yet'}`];
  return lines.join('\n');
}

// 10-Minute Quick Quizzes: five 15-question · 10-minute sprints generated fresh on every attempt
// from PrepNova's existing curated banks and generators (questions already seen are skipped).
import type { BuildSpec } from './paper';
import type { Filter } from './bank';

export interface Sprint { id: string; title: string; short: string; desc: string; icon: string; color: string; from: Filter[]; examId?: string; telugu?: boolean; neg: number }

export const SPRINT_N = 15;
export const SPRINT_MIN = 10;

export const SPRINTS: Sprint[] = [
  { id: 'apgk', title: 'AP Police GK Sprint', short: 'AP Police GK', desc: 'Andhra Pradesh GK + Indian GK · English | తెలుగు', icon: 'Shield', color: '#d97706', from: [{ subject: 'gk', topics: ['Andhra Pradesh GK'] }], examId: 'ap-police-constable-pre', telugu: true, neg: 0 },
  { id: 'quant', title: 'Quantitative / Arithmetic Sprint', short: 'Quant / Arithmetic', desc: 'Arithmetic, number system & data interpretation', icon: 'Calculator', color: '#6366f1', from: [{ subject: 'quant' }], neg: 0.25 },
  { id: 'reasoning', title: 'Reasoning Sprint', short: 'Reasoning', desc: 'Coding, series, puzzles, syllogism & more', icon: 'Brain', color: '#8b5cf6', from: [{ subject: 'reasoning' }], neg: 0.25 },
  { id: 'english', title: 'English Language Sprint', short: 'English Language', desc: 'Grammar, vocabulary, comprehension & usage', icon: 'BookOpen', color: '#0ea5e9', from: [{ subject: 'english' }], neg: 0.25 },
  { id: 'ga', title: 'General Awareness & Current Affairs Sprint', short: 'GA & Current Affairs', desc: 'Polity, history, geography, economy & current affairs', icon: 'Globe2', color: '#10b981', from: [{ subject: 'gk' }, { subject: 'banking' }], neg: 0.25 },
];

export const sprintById = (id: string) => SPRINTS.find((s) => s.id === id);

export function sprintSpec(s: Sprint): Omit<BuildSpec, 'seen' | 'seed'> {
  return {
    title: `10-Min Quiz · ${s.title}`, kind: 'custom', examId: s.examId, key: 'sprint:' + s.id, level: 'Moderate', minutes: SPRINT_MIN,
    sectional: false, practice: false,
    sections: [{ name: s.short, count: SPRINT_N, from: s.from, pos: 1, neg: s.neg }],
    meta: { examName: s.title, notes: [`10-minute quick quiz: ${SPRINT_N} questions in ${SPRINT_MIN} minutes.`] },
  };
}

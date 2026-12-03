import { type Q, type Level, hashStr } from './core';
import { drawQuestions, rrbPaper, type Filter } from './bank';
import type { Paper, Kind } from './store';

export interface SpecSection { name: string; count: number; from: Filter[]; time?: number; pos: number; neg: number }
export interface BuildSpec { title: string; kind: Kind; examId?: string; key: string; level: Level; seed: number; sections: SpecSection[]; minutes: number; sectional: boolean; practice: boolean; seen?: string[]; graded?: boolean; engine?: boolean; topicKey?: string }

export function buildPaper(spec: BuildSpec): Paper {
  const seen = new Set(spec.seen ?? []); const used = new Set<string>(); const qs: Q[] = []; const sections: Paper['sections'] = [];
  if (spec.engine) {
    const all = rrbPaper(spec.seed, spec.level);
    const subj = ['bankr', 'bankq'];
    spec.sections.forEach((s, i) => { const part = all.filter((q) => q.subject === subj[i]).slice(0, s.count); sections.push({ name: s.name, start: qs.length, end: qs.length + part.length, time: s.time, pos: s.pos, neg: s.neg }); qs.push(...part); });
  } else {
    spec.sections.forEach((s, i) => {
      const part = drawQuestions(s.from, s.count, { level: spec.level, seed: spec.seed + i * 104729, seen, used, graded: spec.graded });
      sections.push({ name: s.name, start: qs.length, end: qs.length + part.length, time: s.time, pos: s.pos, neg: s.neg }); qs.push(...part);
    });
  }
  return { id: (hashStr(spec.key + spec.seed + Date.now()) >>> 0).toString(36), title: spec.title, kind: spec.kind, examId: spec.examId, key: spec.key, level: spec.level, sections: sections.filter((s) => s.end > s.start), questions: qs, minutes: spec.minutes, sectional: spec.sectional, practice: spec.practice, createdAt: new Date().toISOString(), topicKey: spec.topicKey };
}

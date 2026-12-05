import { type Q, type Level, EXAM_MIX, hashStr, mulberry32, shuffle } from './core';
import { drawQuestions, rrbPaper, curatedIds, type Filter } from './bank';
import type { Paper, Kind, PaperMeta } from './store';

/** mix = share of Easy / Moderate / Hard questions (any scale, e.g. [30, 50, 20]). extra = own or AI questions used first. */
export interface SpecSection { name: string; count: number; from: Filter[]; time?: number; pos: number; neg: number; extra?: Q[] }
export interface BuildSpec { title: string; kind: Kind; examId?: string; key: string; level: Level; seed: number; sections: SpecSection[]; minutes: number; sectional: boolean; practice: boolean; seen?: string[]; graded?: boolean; engine?: boolean; topicKey?: string; mix?: [number, number, number]; optCount?: 4 | 5; meta?: PaperMeta }

const LV: Level[] = ['Easy', 'Moderate', 'Hard'];
/** Split n into Easy/Moderate/Hard counts by the given weights (largest remainder). */
export function splitMix(n: number, mix: [number, number, number]): [number, number, number] {
  const t = mix[0] + mix[1] + mix[2] || 1; const raw = mix.map((m) => (n * m) / t); const out = raw.map(Math.floor) as [number, number, number];
  let left = n - out[0] - out[1] - out[2]; const order = raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; left > 0; k++, left--) out[order[k % 3][1]]++;
  return out;
}

const neg = (t: string) => t.toLowerCase();
/** Add a fifth option to a 4-option question without changing which option is correct.
 *  The added option is always false: exactly one of the four existing options is correct. */
export function padTo5(q: Q): Q {
  if (q.opts.length !== 4) return q;
  const have = new Set(q.opts.map(neg)); const correct = neg(q.opts[q.ans]);
  const cands = ['None of these', 'All of the above', 'Cannot be determined'].filter((c) => !have.has(neg(c)) && !(c === 'None of these' && /\b(none|neither)\b/.test(correct)) && !(c === 'All of the above' && /\b(all|both)\b/.test(correct)) && !(c === 'Cannot be determined' && /(cannot|can't|insufficient|not possible|indeterminate)/.test(correct)) && !q.opts.some((o) => /(cannot be determined|data insufficient|insufficient)/i.test(o) && c === 'Cannot be determined'));
  if (!cands.length) return q;
  return { ...q, opts: [...q.opts, cands[0]] };
}

export function buildPaper(spec: BuildSpec): Paper {
  const seen = new Set(spec.seen ?? []); const used = new Set<string>(); const qs: Q[] = []; const sections: Paper['sections'] = [];
  if (spec.engine) {
    const all = rrbPaper(spec.seed, spec.level);
    const subj = ['bankr', 'bankq'];
    spec.sections.forEach((s, i) => { const part = all.filter((q) => q.subject === subj[i]).slice(0, s.count); sections.push({ name: s.name, start: qs.length, end: qs.length + part.length, time: s.time, pos: s.pos, neg: s.neg }); qs.push(...part); });
  } else {
    spec.sections.forEach((s, i) => {
      const seed = spec.seed + i * 104729; const r = mulberry32(seed ^ 0x5bd1e995);
      const own = (s.extra ?? []).filter((q) => q && q.opts?.length >= 2 && q.ans >= 0 && q.ans < q.opts.length).slice(0, s.count);
      own.forEach((q) => used.add(q.id));
      const need = s.count - own.length; let drawn: Q[] = [];
      if (need > 0 && s.from.length) {
        const mix = spec.mix ?? (spec.level === 'Exam-level' && !spec.graded ? EXAM_MIX : undefined);
        if (mix) { const parts = splitMix(need, mix); parts.forEach((k, li) => { if (k > 0) drawn.push(...drawQuestions(s.from, k, { level: LV[li], seed: seed + li * 7919, seen, used })); }); if (drawn.length < need) drawn.push(...drawQuestions(s.from, need - drawn.length, { level: spec.level, seed: seed + 31, seen, used })); drawn = shuffle(r, drawn); }
        else drawn = drawQuestions(s.from, need, { level: spec.level, seed, seen, used, graded: spec.graded });
      }
      const part = [...own, ...drawn].slice(0, s.count);
      sections.push({ name: s.name, start: qs.length, end: qs.length + part.length, time: s.time, pos: s.pos, neg: s.neg }); qs.push(...part);
    });
  }
  const questions = spec.optCount === 5 ? qs.map(padTo5) : qs;
  // Everything needed to rebuild exactly this paper elsewhere (challenge links): spec + seed + the seen ids that affected curated ordering.
  const pool = curatedIds(spec.sections.flatMap((x) => x.from)); const seenUsed = (spec.seen ?? []).filter((id) => pool.has(id));
  const { seen: _drop, ...rest } = spec; void _drop;
  return { id: (hashStr(spec.key + spec.seed + Date.now()) >>> 0).toString(36), title: spec.title, kind: spec.kind, examId: spec.examId, key: spec.key, level: spec.level, sections: sections.filter((s) => s.end > s.start), questions, minutes: spec.minutes, sectional: spec.sectional, practice: spec.practice, createdAt: new Date().toISOString(), topicKey: spec.topicKey, meta: { ...(spec.meta || {}), optCount: spec.optCount ?? spec.meta?.optCount, spec: { ...rest, meta: rest.meta ? { ...rest.meta, spec: undefined, seenUsed: undefined, challenge: undefined } : undefined }, seenUsed } };
}

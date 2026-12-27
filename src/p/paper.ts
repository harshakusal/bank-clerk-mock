import { type Q, type Level, EXAM_MIX, hashStr, mulberry32, shuffle } from './core';
import { drawQuestions, rrbPaper, curatedIds, type Filter } from './bank';
import type { Paper, Kind, PaperMeta } from './store';
import { qfp } from './seen';

/** mix = share of Easy / Moderate / Hard questions (any scale, e.g. [30, 50, 20]). extra = own or AI questions used first. */
export interface SpecSection { name: string; count: number; from: Filter[]; time?: number; pos: number; neg: number; extra?: Q[] }
export interface BuildSpec { title: string; kind: Kind; examId?: string; key: string; level: Level; seed: number; sections: SpecSection[]; minutes: number; sectional: boolean; practice: boolean; seen?: string[]; graded?: boolean; engine?: boolean; topicKey?: string; mix?: [number, number, number]; optCount?: 4 | 5; meta?: PaperMeta; /** strict cross-mock no-repeat (new papers); absent on older challenge links, which rebuild with the original algorithm */ fresh?: boolean }

const LV: Level[] = ['Easy', 'Moderate', 'Hard'];
/** Split n into Easy/Moderate/Hard counts by the given weights (largest remainder). */
export function splitMix(n: number, mix: [number, number, number]): [number, number, number] {
  const t = mix[0] + mix[1] + mix[2] || 1; const raw = mix.map((m) => (n * m) / t); const out = raw.map(Math.floor) as [number, number, number];
  let left = n - out[0] - out[1] - out[2]; const order = raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; left > 0; k++, left--) out[order[k % 3][1]]++;
  return out;
}

const neg = (t: string) => t.toLowerCase();
const NUM_OPT = /^([₹+−-]?|Rs\.?\s*)(\d[\d,]*(?:\.\d+)?)(\s*(?:%|°|km\/h|m\/s|days|day|hours|hour|hrs|hr|min|mins|s|sec|cm|mm|m|km|kg|g|L|mL|W|Hz|V|A|Ω|N|J|Pa)?)$/;
function synthNumeric5th(q: Q): Q | null {
  const parsed = q.opts.map((o) => o.trim().match(NUM_OPT));
  if (parsed.some((m) => !m)) return null;
  const parts = parsed.map((m) => {
    const pre = m![1] || '';
    const sign = pre.endsWith('-') || pre.endsWith('−') ? -1 : 1;
    const rawNum = m![2];
    const val = sign * parseFloat(rawNum.replace(/,/g, ''));
    const dec = rawNum.includes('.') ? rawNum.split('.')[1].length : 0;
    const hasComma = rawNum.includes(',');
    const unitPre = pre.replace(/[+−-]$/, '');
    const hasPlus = pre.endsWith('+');
    return { val, dec, hasComma, unitPre, hasPlus, suf: m![3] || '' };
  });
  const unitPre = parts[0].unitPre;
  const suf = parts[0].suf;
  if (!parts.every((p) => p.unitPre === unitPre && p.suf === suf && Number.isFinite(p.val))) return null;
  const vals = parts.map((p) => p.val);
  const sorted = [...vals].sort((a, b) => a - b);
  const diffs: number[] = [];
  for (let i = 1; i < sorted.length; i++) { const d = sorted[i] - sorted[i - 1]; if (d > 1e-9) diffs.push(d); }
  if (!diffs.length) return null;
  diffs.sort((a, b) => a - b);
  const maxDec = Math.max(...parts.map((p) => p.dec));
  const pow = 10 ** maxDec;
  const step = Math.max(1 / pow, Math.round(diffs[0] * pow) / pow);
  const allPos = vals.every((v) => v > 0);
  const allInt = maxDec === 0;
  const anyComma = parts.some((p) => p.hasComma);
  const anyPlus = parts.some((p) => p.hasPlus);
  const haveNum = new Set(vals.map((v) => Math.round(v * pow)));
  const r = mulberry32(hashStr(q.id + '|p5|' + q.q));
  const cands = [
    sorted[sorted.length - 1] + step,
    sorted[0] - step,
    sorted[sorted.length - 1] + 2 * step,
    sorted[0] - 2 * step,
    sorted[1] + step,
    sorted[2] - step,
  ].map((v) => Math.round(v * pow) / pow).filter((v) => Number.isFinite(v) && (!allPos || v > 0) && !haveNum.has(Math.round(v * pow)));
  if (!cands.length) return null;
  const pickVal = cands[Math.floor(r() * Math.min(2, cands.length))];
  const absStr = allInt
    ? (anyComma ? Math.round(Math.abs(pickVal)).toLocaleString('en-IN') : String(Math.round(Math.abs(pickVal))))
    : Math.abs(pickVal).toFixed(maxDec).replace(/\.0+$/, '').replace(/(\.\d*?[1-9])0+$/, '$1');
  const signStr = pickVal < 0 ? '−' : (anyPlus && pickVal > 0 ? '+' : '');
  const fifth = `${unitPre}${signStr}${absStr}${suf}`;
  if (q.opts.some((o) => neg(o) === neg(fifth))) return null;
  const correct = q.opts[q.ans];
  const opts = shuffle(r, [...q.opts, fifth]);
  return { ...q, opts, ans: opts.indexOf(correct) };
}

/** Add a fifth option to a 4-option question without changing which option is correct.
 *  Numeric questions receive a plausible nearby numeric distractor and re-shuffled options;
 *  text questions fall back to a safe standard 5th option. */
export function padTo5(q: Q): Q {
  if (q.opts.length !== 4) return q;
  const numPadded = synthNumeric5th(q);
  if (numPadded) return numPadded;
  const have = new Set(q.opts.map(neg)); const correct = neg(q.opts[q.ans]);
  const cands = ['None of these', 'All of the above', 'Cannot be determined'].filter((c) => !have.has(neg(c)) && !(c === 'None of these' && /\b(none|neither)\b/.test(correct)) && !(c === 'All of the above' && /\b(all|both)\b/.test(correct)) && !(c === 'Cannot be determined' && /(cannot|can't|insufficient|not possible|indeterminate)/.test(correct)) && !q.opts.some((o) => /(cannot be determined|data insufficient|insufficient)/i.test(o) && c === 'Cannot be determined'));
  if (!cands.length) return q;
  return { ...q, opts: [...q.opts, cands[0]] };
}

function legacyBuild(spec: BuildSpec): Paper {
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

/** Strict no-repeat build: excludes every question in spec.seen (ids + content fingerprints, oldest first) and reports freshness. */
function freshBuild(spec: BuildSpec): Paper {
  const keys = spec.seen ?? []; const seen = new Set(keys); const order = new Map<string, number>(); keys.forEach((k, i) => { if (!order.has(k)) order.set(k, i); });
  const used = new Set<string>(); const qs: Q[] = []; const sections: Paper['sections'] = []; let cycled = 0;
  const wasSeen = (q: Q) => seen.has(q.id) || seen.has(qfp(q));
  if (spec.engine) {
    const subj = ['bankr', 'bankq'];
    // group engine questions into passage/DI sets so a set is never split
    const unitsOf = (all: Q[], subject: string) => { const m = new Map<string, Q[]>(); all.forEach((q, i) => { if (q.subject !== subject) return; const g = q.group ? 'g:' + q.group : 's:' + i; m.set(g, [...(m.get(g) || []), q]); }); return Array.from(m.values()); };
    // Engine papers are expensive to build, so build ONE paper and keep its unseen questions/sets;
    // slots left by previously seen questions are refilled from at most 2 more engine papers, then (LRU) from the oldest-seen ones.
    const papers: Q[][] = [rrbPaper(spec.seed >>> 0, spec.level)];
    const age = (u: Q[]) => Math.min(...u.map((q) => Math.min(order.get(q.id) ?? Infinity, order.get(qfp(q)) ?? Infinity)));
    const dup = (q: Q) => used.has(q.id) || used.has(qfp(q));
    const parts = spec.sections.map((s, i) => {
      const out: Q[] = []; const later: Q[][] = [];
      for (const u of unitsOf(papers[0], subj[i] ?? '')) {
        if (out.length >= s.count) break;
        if (u.some(wasSeen) || u.some(dup)) { later.push(u); continue; }
        if (out.length + u.length <= s.count) { out.push(...u); u.forEach((q) => { used.add(q.id); used.add(qfp(q)); }); }
      }
      for (let t = 1; t < 3 && out.length < s.count; t++) {
        if (!papers[t]) papers[t] = rrbPaper((spec.seed + t * 7919) >>> 0, spec.level);
        for (const u of unitsOf(papers[t], subj[i] ?? '')) {
          if (out.length >= s.count) break;
          if (u.some(wasSeen) || u.some(dup)) { if (u.some(wasSeen) && !u.some(dup)) later.push(u); continue; }
          if (out.length + u.length <= s.count) { out.push(...u); u.forEach((q) => { used.add(q.id); used.add(qfp(q)); }); }
        }
      }
      let rep = 0;
      later.sort((a, b) => age(a) - age(b));
      for (const u of later) { if (out.length >= s.count) break; if (u.some(dup)) continue; if (u.length > 1 && out.length + u.length > s.count) continue; for (const q of u) { if (out.length >= s.count) break; out.push(q); used.add(q.id); used.add(qfp(q)); rep++; } }
      // last resort: fill any hole with remaining units even if it means a seen question
      for (const src of papers) { if (out.length >= s.count) break; for (const q of src) { if (out.length >= s.count) break; if (q.subject !== (subj[i] ?? '') || dup(q)) continue; out.push(q); used.add(q.id); used.add(qfp(q)); if (wasSeen(q)) rep++; } }
      return { out, rep };
    });
    cycled += parts.reduce((a, p) => a + p.rep, 0);
    spec.sections.forEach((s, i) => { const part = parts[i]?.out ?? []; sections.push({ name: s.name, start: qs.length, end: qs.length + part.length, time: s.time, pos: s.pos, neg: s.neg }); qs.push(...part); });
  } else {
    spec.sections.forEach((s, i) => {
      const seed = spec.seed + i * 104729; const r = mulberry32(seed ^ 0x5bd1e995);
      const own = (s.extra ?? []).filter((q) => q && q.opts?.length >= 2 && q.ans >= 0 && q.ans < q.opts.length).slice(0, s.count);
      own.forEach((q) => { used.add(q.id); used.add(qfp(q)); });
      const need = s.count - own.length; let drawn: Q[] = [];
      const o = { seen, used, strict: true, order, cyc: { n: 0 } };
      if (need > 0 && s.from.length) {
        const mix = spec.mix ?? (spec.level === 'Exam-level' && !spec.graded ? EXAM_MIX : undefined);
        // difficulty slices take UNSEEN questions only; gaps are filled with unseen questions of any difficulty,
        // and only if the section's unseen pool is truly exhausted are the oldest-seen questions cycled back (LRU).
        if (mix) { const parts = splitMix(need, mix); parts.forEach((k, li) => { if (k > 0) drawn.push(...drawQuestions(s.from, k, { ...o, noCycle: true, level: LV[li], seed: seed + li * 7919 })); }); if (drawn.length < need) drawn.push(...drawQuestions(s.from, need - drawn.length, { ...o, noCycle: true, level: spec.level, seed: seed + 31 }));
          for (let t = 0; drawn.length < need && t < 3; t++) { const before = drawn.length; drawn.push(...drawQuestions(s.from, need - drawn.length, { ...o, noCycle: true, level: spec.level, seed: seed + 977 + t * 7901 })); if (drawn.length === before) break; }
          if (drawn.length < need) drawn.push(...drawQuestions(s.from, need - drawn.length, { ...o, level: spec.level, seed: seed + 31 }));
          drawn = shuffle(r, drawn); }
        else drawn = drawQuestions(s.from, need, { ...o, level: spec.level, seed, graded: spec.graded });
      }
      cycled += o.cyc.n;
      const part = [...own, ...drawn].slice(0, s.count);
      sections.push({ name: s.name, start: qs.length, end: qs.length + part.length, time: s.time, pos: s.pos, neg: s.neg }); qs.push(...part);
    });
  }
  const questions = spec.optCount === 5 ? qs.map(padTo5) : qs;
  // count repeats against history by content (honest freshness report)
  const repeated = qs.filter(wasSeen).length;
  const { seen: seenList, ...rest } = spec;
  const pool = curatedIds(spec.sections.flatMap((x) => x.from));
  return { id: (hashStr(spec.key + spec.seed + Date.now()) >>> 0).toString(36), title: spec.title, kind: spec.kind, examId: spec.examId, key: spec.key, level: spec.level, sections: sections.filter((s) => s.end > s.start), questions, minutes: spec.minutes, sectional: spec.sectional, practice: spec.practice, createdAt: new Date().toISOString(), topicKey: spec.topicKey,
    meta: { ...(spec.meta || {}), optCount: spec.optCount ?? spec.meta?.optCount, spec: { ...rest, meta: rest.meta ? { ...rest.meta, spec: undefined, seenUsed: undefined, challenge: undefined, freshness: undefined } : undefined }, seenUsed: (seenList ?? []).filter((id) => pool.has(id)), seenAll: seenList ?? [], freshness: { total: questions.length, repeated, fresh: questions.length - repeated, cycled, history: keys.length > 0 } } };
}

export function buildPaper(spec: BuildSpec): Paper { return spec.fresh ? freshBuild(spec) : legacyBuild(spec); }

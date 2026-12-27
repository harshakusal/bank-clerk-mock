import { type Q, type Level, EXAM_MIX, hashStr, mulberry32, shuffle } from './core';
import { drawQuestions, rrbPaper, curatedIds, type Filter } from './bank';
import type { Paper, Kind, PaperMeta } from './store';
import { qfp } from './seen';
import { TABLES } from './bank/facts';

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
const NUM_OPT = /^([₹+−-]?|Rs\.?\s*)(\d[\d,]*(?:\.\d+)?)(\s*(?:%|°|km\/h|m\/s|days|day|hours|hour|hrs|hr|min|mins|minutes|minute|years|year|s|sec|cm|mm|m|km|kg|g|L|mL|W|Hz|V|A|Ω|N|J|Pa)?)$/;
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
  return withFifth(q, fifth, r);
}


/** Options (or explanations) that point at other options by letter or position must keep their original order. */
const POS_REF = /\b(?:both|either|neither)\s+\(?[a-e1-5]\)?\s*(?:,|and|or|&)\s*\(?[a-e1-5]\)?\b|\boptions?\s*\(?[a-e]\)?\b|\([a-e]\)\s*(?:and|or|,)\s*\([a-e]\)|\b(?:all|none) of (?:the above|these|them)\b|\babove options\b|\b(?:first|second|third|fourth|fifth|last)\s+(?:option|choice)\b|\b[1-5]\s*(?:,|and|&)\s*[1-5]\s+only\b|\bonly\s+[1-5]\s*(?:,|and|&)\s*[1-5]\b|\b(?:statements?|conclusions?)\s+(?:I|II|III)\s+(?:and|or)\s+(?:I|II|III)\b/i;
const EXP_REF = /\boptions?\s*\(?[a-e]\)?\b|\([a-e]\)\s*(?:and|or|,)\s*\([a-e]\)|\b(?:first|second|third|fourth|fifth|last)\s+(?:option|choice)\b/i;
export function orderLocked(q: Q): boolean {
  if (q.opts.every((o) => /^[A-E]$/.test(o.trim()))) return true; // letter-labelled options (error spotting) stay sorted
  if (q.opts.some((o) => POS_REF.test(o))) return true;
  return (q.exp || []).some((e) => EXP_REF.test(e));
}
function withFifth(q: Q, fifth: string, r: () => number): Q {
  const correct = q.opts[q.ans];
  const opts = orderLocked(q) ? [...q.opts, fifth] : shuffle(r, [...q.opts, fifth]);
  return { ...q, opts, ans: opts.indexOf(correct) };
}

const gcd2 = (a: number, b: number): number => (b ? gcd2(b, a % b) : Math.abs(a));
/** Ratios "a : b" (or three-part "a : b : c") and fractions "a/b"; integers allowed alongside fractions. */
function synthRatioFraction5th(q: Q): Q | null {
  const os = q.opts.map((o) => o.trim());
  const ratioRe = /^(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)(?:\s*:\s*(\d+(?:\.\d+)?))?$/;
  const fracRe = /^(\d+)\s*\/\s*(\d+)$/;
  const intRe = /^\d+$/;
  const r = mulberry32(hashStr(q.id + '|p5rf|' + q.q));
  const have = new Set(os.map(neg));
  if (os.every((o) => ratioRe.test(o))) {
    const parts = os.map((o) => o.match(ratioRe)!);
    const three = parts.map((m) => m[3] !== undefined);
    if (!three.every((t) => t === three[0])) return null;
    const spaced = os.some((o) => /\s:\s/.test(o));
    const sep = spaced ? ' : ' : ':';
    const nums = parts.map((m) => (three[0] ? [m[1], m[2], m[3]] : [m[1], m[2]]).map(Number));
    if (nums.some((n) => n.some((v) => !Number.isFinite(v) || v <= 0))) return null;
    const norm = (n: number[]) => { const g = n.reduce((a, b) => gcd2(a, b)); return n.map((v) => Math.round((v / g) * 1e6) / 1e6).join(':'); };
    const seen = new Set(nums.map(norm));
    const cands: number[][] = [];
    const base = nums[q.ans] ?? nums[0];
    for (const src of [base, ...nums]) {
      for (let i = 0; i < src.length; i++) for (const dlt of [1, -1, 2]) {
        const c = src.slice(); c[i] = c[i] + dlt;
        if (c[i] > 0 && Number.isInteger(c[i]) && !seen.has(norm(c))) { seen.add(norm(c)); cands.push(c); }
      }
    }
    if (!cands.length) return null;
    const fifth = cands[Math.floor(r() * Math.min(3, cands.length))].join(sep);
    if (have.has(neg(fifth))) return null;
    return withFifth(q, fifth, r);
  }
  if (os.some((o) => fracRe.test(o)) && os.every((o) => fracRe.test(o) || intRe.test(o))) {
    const val = (o: string) => { const m = o.match(fracRe); return m ? Number(m[1]) / Number(m[2]) : Number(o); };
    const fr = (o: string): [number, number] => { const m = o.match(fracRe); return m ? [Number(m[1]), Number(m[2])] : [Number(o), 1]; };
    if (os.some((o) => { const [, d] = fr(o); return d === 0; })) return null;
    const vals = os.map(val);
    const same = (v: number) => vals.some((x) => Math.abs(x - v) < 1e-9);
    const cands: string[] = [];
    const [bn, bd] = fr(os[q.ans] ?? os[0]);
    const push = (n: number, d: number) => {
      if (n <= 0 || d <= 0) return;
      const g = gcd2(n, d) || 1; n /= g; d /= g;
      const s = d === 1 ? String(n) : `${n}/${d}`;
      if (!same(n / d) && !have.has(neg(s)) && !cands.includes(s)) cands.push(s);
    };
    push(bn + 1, bd); push(bn - 1, bd); push(bn, bd + 1); push(bn, bd - 1); push(bn + 1, bd + 1); push(bn + 2, bd);
    if (!cands.length) return null;
    return withFifth(q, cands[Math.floor(r() * Math.min(3, cands.length))], r);
  }
  return null;
}

/** Clock times such as "7:45", "07:45" or "7:45 PM": shift by 5–30 minutes, keep the same style. */
function synthClock5th(q: Q): Q | null {
  const re = /^(\d{1,2}):(\d{2})(\s*(?:AM|PM|am|pm|a\.m\.|p\.m\.))?$/;
  const os = q.opts.map((o) => o.trim());
  if (!os.every((o) => re.test(o))) return null;
  const parts = os.map((o) => o.match(re)!);
  const mins = parts.map((m) => Number(m[1]) * 60 + Number(m[2]));
  if (parts.some((m) => Number(m[2]) > 59)) return null;
  // "a:bb" also matches the ratio pattern; a question that talks about ratios/proportions is a ratio, not a clock time.
  const ratioWording = /\b(ratio|ratios|proportion|proportions|proportionate)\b/i.test(q.q);
  const clockWording = /\b(clock|time|o'clock|hours?|minutes?)\b|\b[ap]\.?m\.?\b/i.test(q.q) || parts.some((m) => !!m[3] || m[1].startsWith('0'));
  if (ratioWording && !clockWording) return null;
  const pad = parts[0][1].length === 2;
  const suffix = parts[0][3] || '';
  if (!parts.every((m) => (m[3] || '').toLowerCase() === suffix.toLowerCase())) return null;
  const r = mulberry32(hashStr(q.id + '|p5t|' + q.q));
  const base = mins[q.ans] ?? mins[0];
  for (const dlt of [15, -15, 10, -10, 30, -30, 5, -5, 20, -20]) {
    const t = base + dlt; if (t < 0 || t >= 24 * 60) continue;
    if (mins.some((x) => x === t)) continue;
    const h = Math.floor(t / 60), mm = t % 60;
    const fifth = `${pad ? String(h).padStart(2, '0') : String(h)}:${String(mm).padStart(2, '0')}${suffix}`;
    if (q.opts.some((o) => neg(o.trim()) === neg(fifth))) continue;
    return withFifth(q, fifth, r);
  }
  return null;
}


const escRe = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const tmplRe = (t: string) => new RegExp('^' + escRe(t).replace('\\{k\\}', '(.+?)').replace('\\{v\\}', '(.+?)') + '$');
interface FactTpl { re: RegExp; kind: 'fwd' | 'rev'; rows: [string, string][] }
let FACT_TPLS: FactTpl[] | null = null;
function factTpls(): FactTpl[] {
  if (FACT_TPLS) return FACT_TPLS;
  const out: FactTpl[] = [];
  for (const t of TABLES as { fwd: string; rev?: string; rows: [string, string][] }[]) {
    out.push({ re: tmplRe(t.fwd), kind: 'fwd', rows: t.rows });
    if (t.rev) out.push({ re: tmplRe(t.rev), kind: 'rev', rows: t.rows });
  }
  FACT_TPLS = out; return out;
}
/** Fact-table question: borrow another value (or key) from the same table, only when it is definitely not an answer to this question. */
function factFifth(q: Q): Q | null {
  if (q.src !== 'fact') return null;
  const os = q.opts.map((o) => o.trim());
  const correct = q.opts[q.ans].trim();
  const have = new Set(os.map(neg));
  for (const t of factTpls()) {
    const m = q.q.trim().match(t.re); if (!m) continue;
    let pool: string[] = [];
    if (t.kind === 'fwd') {
      const k = m[1];
      const rows = t.rows.filter((x) => x[0] === k);
      if (rows.length !== 1 || rows[0][1] !== correct) continue;
      // values of other keys, excluding anything this key maps to
      const own = new Set(t.rows.filter((x) => x[0] === k).map((x) => x[1]));
      pool = t.rows.filter((x) => x[0] !== k && !own.has(x[1])).map((x) => x[1]);
    } else {
      const v = m[1];
      const keys = Array.from(new Set(t.rows.filter((x) => x[1] === v).map((x) => x[0])));
      if (keys.length !== 1 || keys[0] !== correct) continue;
      // keys whose value differs from v (a key listed with v anywhere is excluded)
      const bad = new Set(t.rows.filter((x) => x[1] === v).map((x) => x[0]));
      pool = t.rows.filter((x) => x[1] !== v && !bad.has(x[0])).map((x) => x[0]);
    }
    pool = Array.from(new Set(pool)).filter((x) => !have.has(neg(x.trim())) && !POS_REF.test(x) && !/^(all|none) of/i.test(x));
    if (!pool.length) continue;
    const r = mulberry32(hashStr(q.id + '|p5f|' + q.q));
    return withFifth(q, pool[Math.floor(r() * pool.length)], r);
  }
  return null;
}

/** Add a fifth option to a 4-option question without changing which option is correct.
 *  Numeric questions receive a plausible nearby numeric distractor and re-shuffled options;
 *  text questions fall back to a safe standard 5th option. */
export function padTo5(q: Q): Q {
  if (q.opts.length !== 4) return q;
  const numPadded = synthNumeric5th(q);
  if (numPadded) return numPadded;
  // Clock times ('7:45') also look like ratios, so try the clock handler first; it declines ratio-worded questions.
  const rfPadded = synthClock5th(q) ?? synthRatioFraction5th(q);
  if (rfPadded) return rfPadded;
  const factPadded = factFifth(q);
  if (factPadded) return factPadded;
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
      // A difficulty level can have too few distinct questions for the section (e.g. CA Foundation Paper 4 at Easy/Moderate).
      // Fill any gap from other difficulty levels of the same topics: unseen questions first, then oldest-seen (LRU).
      if (drawn.length < need && s.from.length) {
        const others = (['Moderate', 'Hard', 'Easy', 'Exam-level'] as Level[]).filter((l) => l !== spec.level);
        others.forEach((lv, t) => { if (drawn.length < need) drawn.push(...drawQuestions(s.from, need - drawn.length, { ...o, noCycle: true, level: lv, seed: seed + 6007 + t * 7901 })); });
        others.forEach((lv, t) => { if (drawn.length < need) drawn.push(...drawQuestions(s.from, need - drawn.length, { ...o, level: lv, seed: seed + 6011 + t * 7901 })); });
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

/** GK topics that belong to states other than Andhra Pradesh / Telangana. */
export const OTHER_STATE_GK_TOPICS = ['Uttar Pradesh GK', 'Bihar GK', 'Rajasthan GK', 'Maharashtra GK'];
/** AP and Telangana exams (APPSC, TGPSC, AP/TS police, TET, LAWCET, EdCET, EAPCET, POLYCET, ICET, ECET, state AE…). */
export function isApTsExam(id?: string): boolean {
  if (!id) return false;
  return /^(appsc-|tspsc-|ap-|ts-|ecet-|genco-transco-ae-|state-ae-|pgecet-)/.test(id) || ['police-ts-ap-pre', 'police-si-ts', 'eapcet-am'].includes(id);
}
/** Telangana-only exams: TGPSC, TS EAPCET, TS POLYCET. */
export function isTelanganaOnlyExam(id?: string): boolean { return !!id && (/^tspsc-/.test(id) || ['ts-eapcet-e', 'ts-polycet'].includes(id)); }
/** Current-affairs topic with AP & Telangana 2026 news; drawn only by AP/TS exams. */
export const APTS_CA_TOPIC = 'AP & TS Current Affairs';
/**
 * AP/TS exams: drop other states' GK from every gk filter, and let filters that draw Current Affairs
 * (or all of gk) also draw the AP & TS current-affairs topic.
 * Other exams (and papers without an exam): never draw the AP & TS current-affairs topic unless a filter names it.
 */
function scopeStateGk(spec: BuildSpec): BuildSpec {
  const apts = isApTsExam(spec.examId);
  return { ...spec, sections: spec.sections.map((s) => ({ ...s, from: s.from.map((f) => {
    if (f.subject !== 'gk') return f;
    if (apts) {
      const g: Filter = { ...f, excludeTopics: Array.from(new Set([...(f.excludeTopics ?? []), ...OTHER_STATE_GK_TOPICS])) };
      if (g.topics?.length && g.topics.includes('Current Affairs') && !g.topics.includes(APTS_CA_TOPIC)) g.topics = [...g.topics, APTS_CA_TOPIC];
      return g;
    }
    if (f.topics?.includes(APTS_CA_TOPIC)) return f;
    return { ...f, excludeTopics: Array.from(new Set([...(f.excludeTopics ?? []), APTS_CA_TOPIC])) };
  }) })) };
}

/** GK topics that belong to one particular state. */
export const STATE_GK_TOPICS = [...OTHER_STATE_GK_TOPICS, 'Andhra Pradesh GK', 'Telangana & Andhra Pradesh'];
/** Other states' own exams → the state GK topic(s) they may keep (none for TN / Delhi). */
const OTHER_STATE_EXAMS: Record<string, string[]> = {
  'up-police-constable': ['Uttar Pradesh GK'],
  'bihar-police-constable': ['Bihar GK'],
  'rajasthan-police-constable': ['Rajasthan GK'],
  'maharashtra-police-bharti': ['Maharashtra GK'],
  'mht-cet-pcm': ['Maharashtra GK'],
  'tnpsc-g4': [],
  'delhi-police-const': [],
  'dsssb-prt': [],
};
/** Generic state-level mocks: the state selector decides their state GK, so they are left alone here. */
export function isGenericStateMock(id: string): boolean {
  return /^state-psc-/.test(id) || /^state-je-/.test(id) || ['state-police-constable-generic', 'state-tet-generic', 'high-court-assistant', 'forest-officer-generic'].includes(id);
}
export function isOtherStateExam(id?: string): boolean { return !!id && Object.prototype.hasOwnProperty.call(OTHER_STATE_EXAMS, id); }
/** National exams: any exam that is not AP/TS, not another state's own exam and not a generic state-level mock. */
export function isNationalExam(id?: string): boolean { return !!id && !isApTsExam(id) && !isOtherStateExam(id) && !isGenericStateMock(id); }
/**
 * National exams: drop every state-specific GK topic. Other states' own exams: keep their own state's GK, drop the other states'.
 * A topic a gk filter names explicitly is left alone. Returns the spec unchanged when nothing applies, and marks whether anything was excluded.
 */
/**
 * Extra state-GK exclusions on top of scopeStateGk:
 * - Telangana-only exams: drop 'Andhra Pradesh GK' (keep 'Telangana & Andhra Pradesh').
 * - National exams: drop every state-specific GK topic. Other states' own exams: keep their own state's GK, drop the other states'.
 * A topic a gk filter names explicitly is left alone. `changed` says whether anything was excluded.
 */
function scopeExamStateGk(spec: BuildSpec): { spec: BuildSpec; changed: boolean } {
  const id = spec.examId;
  if (!id || isGenericStateMock(id)) return { spec, changed: false };
  let drop: string[];
  if (isTelanganaOnlyExam(id)) drop = ['Andhra Pradesh GK'];
  else if (isApTsExam(id)) return { spec, changed: false };
  else { const keep = OTHER_STATE_EXAMS[id] ?? []; drop = STATE_GK_TOPICS.filter((t) => !keep.includes(t)); }
  let changed = false;
  const sections = spec.sections.map((s) => ({ ...s, from: s.from.map((f) => {
    if (f.subject !== 'gk') return f;
    const ex = drop.filter((t) => !f.topics?.includes(t) && !f.excludeTopics?.includes(t));
    if (!ex.length) return f;
    changed = true;
    return { ...f, excludeTopics: [...(f.excludeTopics ?? []), ...ex] };
  }) }));
  return changed ? { spec: { ...spec, sections }, changed } : { spec, changed: false };
}
/**
 * The filters of an exam's sections after the same state-GK scoping buildPaper applies (scopeStateGk + scopeExamStateGk),
 * for features that pick questions directly instead of through buildPaper (e.g. Telugu / Hindi medium practice).
 */
export function scopedExamFilters(examId: string | undefined, sections: { from: Filter[] }[]): Filter[][] {
  const base: BuildSpec = { title: '', kind: 'practice', examId, key: '', level: 'Moderate', seed: 1, minutes: 1, sectional: false, practice: true,
    sections: sections.map((s) => ({ name: '', count: 1, from: s.from, pos: 1, neg: 0 })) };
  return scopeExamStateGk(scopeStateGk(base)).spec.sections.map((s) => s.from);
}
function buildScoped(s: BuildSpec): Paper { return s.fresh ? freshBuild(s) : legacyBuild(s); }
export function buildPaper(spec: BuildSpec): Paper {
  const base = scopeStateGk(spec);
  const { spec: scoped, changed } = scopeExamStateGk(base);
  const paper = buildScoped(scoped);
  if (!changed) return paper;
  const want = scoped.sections.reduce((a, s) => a + s.count, 0);
  if (paper.questions.length >= want) return paper;
  // Leaving out state GK made the paper short: rebuild without the new exclusions so the paper stays full.
  const full = buildScoped(base);
  return full.questions.length > paper.questions.length ? full : paper;
}

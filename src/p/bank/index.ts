import { type Q, type GenDef, type Level, type RNG, hashStr, mulberry32, shuffle, pick, lvlNum } from '../core';
import { QUANT } from './quant';
import { REASONING } from './reasoning';
import { MATHS } from './maths';
import { PHYSICS, CHEMISTRY } from './science';
import { CS } from './cs';
import { FACTS } from './facts';
import { CUR_SCI, type CSet } from './cur-sci';
import { CUR_GK } from './cur-gk';
import { CUR_PRO } from './cur-pro';
import { CUR_DEEP } from './cur-deep';
import { ENGG } from './engg';
import { MORE } from './more';
import { HARD } from './hard';
import { CUR_DEEP2 } from './cur-deep2';
import { CUR_DEEP3 } from './cur-deep3';
import { CUR_DEEP4 } from './cur-deep4';
import { CUR_POLICE } from './cur-police';
import { CUR_CA, CA_BANK_TOPIC, CA_BANK_TOPIC_BANKING } from './cur-affairs';
import { CUR_AP_POLICE } from './cur-ap-police';
import { CUR_QUALITY } from './cur-quality';
import { CUR_POLISH } from './cur-polish';
import { CUR_APTS } from './cur-apts';
import { CUR_NATIONAL } from './cur-national';
import { GEN_QUALITY } from './gen-quality';
import { qfp } from '../seen';
import { generatePaper, hashStr as eHash, type Question as EQ, type PaperLevel } from '../../gen/engine';

export interface SubjectInfo { id: string; name: string; icon: string; color: string; blurb: string }
export const SUBJECTS: SubjectInfo[] = [
  { id: 'quant', name: 'Quantitative Aptitude', icon: 'Calculator', color: '#6366f1', blurb: 'Arithmetic, number system, DI, mensuration' },
  { id: 'bankq', name: 'Numerical Ability (Bank pattern)', icon: 'BarChart3', color: '#4f46e5', blurb: 'Simplification, approximation, series, quadratic, DI caselets' },
  { id: 'reasoning', name: 'Logical Reasoning', icon: 'Brain', color: '#8b5cf6', blurb: 'Coding, series, directions, blood relations, syllogism' },
  { id: 'bankr', name: 'Reasoning Ability (Bank pattern)', icon: 'Puzzle', color: '#7c3aed', blurb: 'Seating & floor puzzles, inequality, syllogism, alphanumeric series' },
  { id: 'english', name: 'English Language', icon: 'BookOpen', color: '#0ea5e9', blurb: 'Grammar, vocabulary, comprehension, idioms' },
  { id: 'gk', name: 'General Awareness', icon: 'Globe2', color: '#10b981', blurb: 'Polity, history, geography, economy, science' },
  { id: 'hindi', name: 'Hindi Language', icon: 'BookOpen', color: '#e11d48', blurb: 'Vocabulary, grammar, idioms and literature (UP / Bihar / Rajasthan police & state exams)' },
  { id: 'banking', name: 'Banking & Insurance', icon: 'Landmark', color: '#059669', blurb: 'RBI, banking terms, insurance awareness' },
  { id: 'computer', name: 'Computer Awareness', icon: 'Monitor', color: '#14b8a6', blurb: 'Abbreviations, shortcuts, fundamentals' },
  { id: 'maths', name: 'Mathematics', icon: 'Sigma', color: '#f59e0b', blurb: 'Class 10, Intermediate & JEE maths' },
  { id: 'physics', name: 'Physics', icon: 'Atom', color: '#ef4444', blurb: 'Mechanics to modern physics' },
  { id: 'chemistry', name: 'Chemistry', icon: 'FlaskConical', color: '#ec4899', blurb: 'Physical, inorganic, organic' },
  { id: 'biology', name: 'Biology', icon: 'Dna', color: '#22c55e', blurb: 'Botany & zoology for NEET and boards' },
  { id: 'cs', name: 'Computer Science', icon: 'Code2', color: '#3b82f6', blurb: 'DSA, OS, DBMS, networks, programming' },
  { id: 'engineering', name: 'Engineering Core', icon: 'Cog', color: '#64748b', blurb: 'Electrical, mechanical, civil, electronics' },
  { id: 'civil', name: 'Civil Engineering', icon: 'HardHat', color: '#b45309', blurb: 'SOM, structures, RCC, geotech, fluids, hydrology, environmental, transportation, surveying' },
  { id: 'mech', name: 'Mechanical Engineering', icon: 'Wrench', color: '#475569', blurb: 'TOM, SOM, thermo, fluids, heat transfer, manufacturing, design, IC engines, RAC, IE' },
  { id: 'elec', name: 'Electrical Engineering', icon: 'Zap', color: '#ca8a04', blurb: 'Circuits, machines, power systems' },
  { id: 'ece', name: 'Electronics & Communication', icon: 'Radio', color: '#0891b2', blurb: 'Analog, digital, communication' },
  { id: 'inst', name: 'Instrumentation', icon: 'Gauge', color: '#0d9488', blurb: 'Measurements, transducers, control basics' },
  { id: 'cheme', name: 'Chemical Engineering', icon: 'Beaker', color: '#be185d', blurb: 'Process calculations, fluid flow, mass transfer' },
  { id: 'pharma', name: 'Pharmacy', icon: 'Pill', color: '#7c3aed', blurb: 'Pharmacology & pharmaceutics basics (GPAT)' },
  { id: 'agri', name: 'Agriculture', icon: 'Sprout', color: '#16a34a', blurb: 'Agronomy, soils, fertilisers (ICAR / agri officer)' },
  { id: 'commerce', name: 'Commerce & Accounts', icon: 'Receipt', color: '#2563eb', blurb: 'Accounting & business economics basics (CA Foundation)' },
  { id: 'medical', name: 'Pre-clinical Medicine', icon: 'Stethoscope', color: '#dc2626', blurb: 'Anatomy, physiology, biochemistry, microbiology, pathology basics (not clinical subjects)' },
  { id: 'teaching', name: 'Child Development & Pedagogy', icon: 'GraduationCap', color: '#f97316', blurb: 'CTET/TET learning theories & inclusion' },
  { id: 'legal', name: 'Legal Reasoning', icon: 'Scale', color: '#a855f7', blurb: 'Principles, maxims and constitutional law' },
];
export const subjectName = (id: string) => SUBJECTS.find((s) => s.id === id)?.name ?? id;

// ---------- sources ----------
type Source = { kind: 'gen'; subject: string; topic: string; sub: string; g: GenDef } | { kind: 'cur'; subject: string; topic: string; sub: string; set: CSet; i: number };
const GENS: GenDef[] = [...QUANT, ...REASONING, ...MATHS, ...PHYSICS, ...CHEMISTRY, ...CS, ...FACTS, ...ENGG, ...MORE, ...HARD, ...GEN_QUALITY];
const SETS: CSet[] = [...CUR_SCI, ...CUR_GK, ...CUR_PRO, ...CUR_DEEP, ...CUR_DEEP2, ...CUR_DEEP3, ...CUR_DEEP4, ...CUR_POLICE, ...CUR_AP_POLICE, ...CUR_CA, ...CUR_QUALITY, ...CUR_POLISH, ...CUR_APTS, ...CUR_NATIONAL];
/** Verified Current Affairs get a mild ordering boost so GA / banking-awareness sections reliably include fresh 2025–26 questions (still subject to the no-repeat registry). */
const CA_BOOST = 0.9;
/** …but never more than this share of a broad draw, so Current Affairs stay a realistic slice of GA (and the 50-question pool lasts across many mocks). Explicit 'Current Affairs'-only practice is uncapped. */
const CA_SHARE = 0.2;
function capCa<T>(arr: T[], n: number, setOf: (x: T) => CSet, hasOthers: boolean): T[] {
  if (!hasOthers) return arr; const quota = Math.max(1, Math.ceil(n * CA_SHARE)); let c = 0; const keep: T[] = []; const over: T[] = [];
  for (const x of arr) { if (isCaSet(setOf(x))) { if (c++ < quota) keep.push(x); else over.push(x); } else keep.push(x); }
  return keep.concat(over);
}
const isCaSet = (s: CSet) => s.topic === CA_BANK_TOPIC || s.topic === CA_BANK_TOPIC_BANKING;
const SOURCES: Source[] = [
  ...GENS.map((g) => ({ kind: 'gen' as const, subject: g.subject, topic: g.topic, sub: g.sub, g })),
  ...SETS.flatMap((set) => set.items.map((_, i) => ({ kind: 'cur' as const, subject: set.subject, topic: set.topic, sub: set.sub, set, i }))),
];

// Bank-pattern (existing RRB engine) topics
const BANKR_TOPICS = ['Puzzles & Seating', 'Syllogism', 'Inequality', 'Alphanumeric Series', 'Blood Relation', 'Direction Sense', 'Coding-Decoding'];
const BANKQ_TOPICS = ['Simplification', 'Approximation', 'Number Series', 'Quadratic Equations', 'Data Interpretation', 'Arithmetic Word Problems'];
const engTopic = (q: EQ): string => {
  if (q.section === 'Reasoning') return /Puzzle|Seating|Circular|Row|Floor|Box|Month|Compar/i.test(q.topic) ? 'Puzzles & Seating' : BANKR_TOPICS.includes(q.topic) ? q.topic : 'Coding-Decoding';
  return ['Simplification', 'Approximation', 'Number Series', 'Quadratic Equations', 'Data Interpretation'].includes(q.topic) ? q.topic : 'Arithmetic Word Problems';
};

export interface TopicNode { topic: string; subs: string[]; count: number; gen: boolean }
let TREE: Record<string, TopicNode[]> | null = null;
export function topicTree(): Record<string, TopicNode[]> {
  if (TREE) return TREE;
  const t: Record<string, TopicNode[]> = {};
  for (const s of SOURCES) {
    const arr = (t[s.subject] ||= []); let n = arr.find((x) => x.topic === s.topic);
    if (!n) { n = { topic: s.topic, subs: [], count: 0, gen: false }; arr.push(n); }
    if (!n.subs.includes(s.sub)) n.subs.push(s.sub);
    n.count += s.kind === 'gen' ? 0 : 1; if (s.kind === 'gen') n.gen = true;
  }
  t.bankr = BANKR_TOPICS.map((x) => ({ topic: x, subs: [x], count: 0, gen: true }));
  t.bankq = BANKQ_TOPICS.map((x) => ({ topic: x, subs: [x], count: 0, gen: true }));
  TREE = t; return t;
}
export function stats() {
  const tree = topicTree();
  const topics = Object.values(tree).reduce((a, b) => a + b.length, 0);
  const subs = Object.values(tree).reduce((a, b) => a + b.reduce((x, y) => x + y.subs.length, 0), 0);
  return { generators: GENS.length, curated: SETS.reduce((a, s) => a + s.items.length, 0), topics, subs, subjects: SUBJECTS.length };
}

const letterOpts = (o: string[]) => o.every((x) => /^[A-E]$/.test(x));
function fromCur(src: Extract<Source, { kind: 'cur' }>, r: RNG): Q {
  const [q, opts, exp, d] = src.set.items[src.i];
  const correct = opts[0];
  let o = letterOpts(opts) ? opts.slice().sort() : shuffle(r, opts);
  const nImp = o.indexOf('No improvement'); if (nImp >= 0) { o = o.filter((x) => x !== 'No improvement').concat('No improvement'); }
  return { id: '', subject: src.subject, topic: src.topic, sub: src.sub, d: d ?? 2, q, opts: o, ans: o.indexOf(correct), exp: [exp], src: 'bank' };
}
export function finalizeId(q: Q): Q { q.id = (q.src === 'rrb' ? 'r' : q.src === 'bank' ? 'b' : 'g') + hashStr(q.subject + '|' + q.q + '|' + (q.passage || '') + '|' + (q.src === 'bank' ? '' : q.opts.slice().sort().join('|'))).toString(36); return q; }

/** Pick difficulty for a generator call given the paper level. */
function genD(r: RNG, level: Level): 1 | 2 | 3 {
  const x = r();
  if (level === 'Easy') return x < 0.75 ? 1 : 2;
  if (level === 'Moderate') return x < 0.2 ? 1 : x < 0.8 ? 2 : 3;
  if (level === 'Exam-level') return x < 0.1 ? 1 : x < 0.45 ? 2 : 3;
  return x < 0.15 ? 2 : 3;
}

export interface Filter { subject: string; topics?: string[]; subs?: string[]; /** topics never drawn for this filter (e.g. other states' GK in AP/TS exams) */ excludeTopics?: string[] }
const matches = (s: { subject: string; topic: string; sub: string }, f: Filter) => s.subject === f.subject && (!f.topics?.length || f.topics.includes(s.topic)) && (!f.subs?.length || f.subs.includes(s.sub)) && (!f.excludeTopics?.length || !f.excludeTopics.includes(s.topic));

// ---------- engine pool (bank pattern) ----------
const enginePool: Record<string, Q[]> = {};
function engineQs(seed: number, level: Level): Q[] {
  const key = `${seed}|${level}`; if (enginePool[key]) return enginePool[key];
  const date = `x${seed % 100000}`;
  const paper = generatePaper(date, 4 + (seed % 997), eHash(date), (level === 'Exam-level' ? 'Hard' : level) as PaperLevel);
  const out = paper.map((q, i) => finalizeId({ id: '', subject: q.section === 'Reasoning' ? 'bankr' : 'bankq', topic: engTopic(q), sub: engTopic(q), d: (q.difficulty === 'Easy' ? 1 : q.difficulty === 'Moderate' ? 2 : 3) as 1 | 2 | 3, q: q.question, opts: q.options, ans: q.correctIndex, exp: q.explanation, tip: q.shortcut, trap: q.commonTrap, passage: q.passage, passageTitle: q.passageTitle, table: q.table, src: 'rrb' as const, group: q.passage || q.table ? `g${seed}-${q.passageTitle || q.topic}-${(q.passage || q.table?.title || '').length}` : undefined, _i: i } as Q & { group?: string; _i: number }));
  enginePool[key] = out; return out;
}
/** Full engine paper (used by the IBPS RRB Clerk preset). */
export function rrbPaper(seed: number, level: Level): Q[] { return engineQs(seed, level).map((q) => ({ ...q })); }

/** Take n questions from engine pool for a filter, keeping passage groups intact.
 *  strict: skip questions (or whole groups) whose id/fingerprint is in `seen`; if still short, cycle the oldest-seen ones (LRU). */
function fromEngine(f: Filter, n: number, level: Level, seed: number, used: Set<string>, seen?: Set<string>, strict?: PickOpts): Q[] {
  const out: Q[] = []; let k = 0;
  const isSeen = (q: Q) => !!seen && (seen.has(q.id) || seen.has(qfp(q)));
  const deferred: Q[][] = [];
  const maxK = strict?.strict ? 3 : 4; // tight cap: at most 3 engine papers per draw
  const mark = (q: Q) => { used.add(q.id); if (strict?.strict) used.add(qfp(q)); };
  const taken = (q: Q) => used.has(q.id) || (!!strict?.strict && used.has(qfp(q)));
  while (out.length < n && k < maxK) {
    const pool = engineQs(seed + k * 7919, level).filter((q) => q.subject === f.subject && (!f.topics?.length || f.topics.includes(q.topic)) && !taken(q));
    // groups first, then singles
    const groups: Record<string, Q[]> = {}; const singles: Q[] = [];
    for (const q of pool) { const g = (q as Q & { group?: string }).group; if (g) (groups[g] ||= []).push(q); else singles.push(q); }
    for (const g of Object.values(groups)) {
      if (strict?.strict && g.some(isSeen)) { deferred.push(g); continue; }
      if (out.length + g.length <= n) { g.forEach((q) => { mark(q); out.push(q); }); }
    }
    for (const q of singles) { if (out.length >= n) break; if (strict?.strict && isSeen(q)) { deferred.push([q]); continue; } mark(q); out.push(q); }
    k++;
  }
  if (strict?.strict && !strict.noCycle && out.length < n && deferred.length) {
    // LRU fallback: oldest-seen first
    const age = (g: Q[]) => Math.min(...g.map((q) => strict.order?.get(q.id) ?? strict.order?.get(qfp(q)) ?? 0));
    deferred.sort((a, b) => age(a) - age(b));
    for (const g of deferred) { if (out.length >= n) break; if (g.some(taken)) continue; if (g.length > 1 && out.length + g.length > n) continue; for (const q of g) { if (out.length >= n) break; mark(q); out.push(q); if (strict.cyc) strict.cyc.n++; } }
  }
  return out;
}

export interface PickOpts { level: Level; seed: number; seen?: Set<string>; used?: Set<string>; graded?: boolean; /** strict cross-mock no-repeat */ strict?: boolean; /** key -> LRU rank (0 = oldest) */ order?: Map<string, number>; /** shared out-counter: previously seen questions reused because a pool was exhausted */ cyc?: { n: number }; /** difficulty slice: return only unseen questions (the section fills gaps, then cycles LRU once at the end) */ noCycle?: boolean }
/** Draw n unique questions matching any of the filters. */
export function drawQuestions(filters: Filter[], n: number, o: PickOpts): Q[] {
  if (o.strict) return drawStrict(filters, n, o);
  const r = mulberry32(o.seed); const used = o.used ?? new Set<string>(); const out: Q[] = [];
  const engineF = filters.filter((f) => f.subject === 'bankr' || f.subject === 'bankq');
  const normalF = filters.filter((f) => !(f.subject === 'bankr' || f.subject === 'bankq'));
  const srcs = SOURCES.filter((s) => normalF.some((f) => matches(s, f)));
  let engineShare = engineF.length ? (srcs.length ? Math.round((n * engineF.length) / filters.length) : n) : 0;
  if (engineShare) { for (const f of engineF) { const take = Math.ceil(engineShare / engineF.length); out.push(...fromEngine(f, Math.min(take, n - out.length), o.level, o.seed, used)); } engineShare = out.length; }
  const target = lvlNum(o.level);
  const curated = srcs.filter((s) => s.kind === 'cur') as Extract<Source, { kind: 'cur' }>[];
  const gens = srcs.filter((s) => s.kind === 'gen') as Extract<Source, { kind: 'gen' }>[];
  // order curated: unseen first, closer difficulty first, random within
  const hasOthers = gens.length > 0 || curated.some((s) => !isCaSet(s.set));
  const scored0 = shuffle(r, curated).map((s) => { const d = s.set.items[s.i][3] ?? 2; const id = finalizeId(fromCur(s, mulberry32(1))).id; return { s, id, score: (o.seen?.has(id) ? 10 : 0) + Math.abs(d - target) * (o.level === 'Hard' ? 1.5 : 1) + r() * 1.2 - (isCaSet(s.set) ? CA_BOOST : 0) }; }).sort((a, b) => a.score - b.score);
  const scored = capCa(scored0, n, (x) => x.s.set, hasOthers);
  let ci = 0, guard = 0;
  const wantGenFrac = gens.length ? Math.min(0.85, gens.length / (gens.length + curated.length / 6)) : 0;
  while (out.length < n && guard++ < n * 60) {
    const useGen = gens.length && (ci >= scored.length || r() < wantGenFrac);
    let q: Q | null = null;
    if (useGen) { const g = pick(r, gens); const d = o.graded ? (([1, 1, 2, 2, 3] as const)[Math.min(4, Math.floor((out.length / Math.max(1, n)) * 5))]) : genD(r, o.level); try { q = finalizeId(g.g.gen(r, d)); } catch { q = null; } if (q && q.sub !== g.sub) q.sub = g.sub; }
    else if (ci < scored.length) { q = finalizeId(fromCur(scored[ci].s, r)); ci++; }
    else break;
    if (!q || used.has(q.id) || q.ans < 0 || q.opts.length < 2) continue;
    used.add(q.id); out.push(q);
  }
  if (o.graded) out.sort((a, b) => a.d - b.d);
  return out;
}

/** Strict no-repeat draw: previously seen questions (by id or content fingerprint) are excluded first;
 *  generators are re-rolled; only when the unseen pool cannot fill the section are the oldest-seen questions cycled back (LRU). */
function drawStrict(filters: Filter[], n: number, o: PickOpts): Q[] {
  const r = mulberry32(o.seed); const used = o.used ?? new Set<string>(); const out: Q[] = []; const seen = o.seen ?? new Set<string>();
  const fpOf = new Map<Q, string>(); const fp = (q: Q) => { let f = fpOf.get(q); if (!f) { f = qfp(q); fpOf.set(q, f); } return f; };
  const isSeen = (q: Q) => seen.has(q.id) || seen.has(fp(q));
  const taken = (q: Q) => used.has(q.id) || used.has(fp(q));
  const take = (q: Q, cycled = false) => { used.add(q.id); used.add(fp(q)); out.push(q); if (cycled && o.cyc) o.cyc.n++; };
  const engineF = filters.filter((f) => f.subject === 'bankr' || f.subject === 'bankq');
  const normalF = filters.filter((f) => !(f.subject === 'bankr' || f.subject === 'bankq'));
  const srcs = SOURCES.filter((s) => normalF.some((f) => matches(s, f)));
  const engineShare = engineF.length ? (srcs.length ? Math.round((n * engineF.length) / filters.length) : n) : 0;
  if (engineShare) for (const f of engineF) { const t = Math.ceil(engineShare / engineF.length); if (out.length < n) out.push(...fromEngine(f, Math.min(t, n - out.length), o.level, o.seed, used, seen, o)); }
  const target = lvlNum(o.level);
  const curated = srcs.filter((s) => s.kind === 'cur') as Extract<Source, { kind: 'cur' }>[];
  const gens = srcs.filter((s) => s.kind === 'gen') as Extract<Source, { kind: 'gen' }>[];
  const cq = shuffle(r, curated).map((s) => ({ s, q: finalizeId(fromCur(s, r)), d: s.set.items[s.i][3] ?? 2 }));
  const hasOthers = gens.length > 0 || curated.some((s) => !isCaSet(s.set));
  const freshCur0 = cq.filter((c) => !isSeen(c.q) && !taken(c.q)).map((c) => ({ ...c, score: Math.abs(c.d - target) * (o.level === 'Hard' ? 1.5 : 1) + r() * 1.2 - (isCaSet(c.s.set) ? CA_BOOST : 0) })).sort((a, b) => a.score - b.score);
  const freshCur = capCa(freshCur0, n, (x) => x.s.set, hasOthers);
  const age = (q: Q) => Math.min(o.order?.get(q.id) ?? Infinity, o.order?.get(fp(q)) ?? Infinity);
  const oldCur = cq.filter((c) => isSeen(c.q)).sort((a, b) => age(a.q) - age(b.q));
  let ci = 0, guard = 0, stale = 0;
  const wantGenFrac = gens.length ? Math.min(0.85, gens.length / (gens.length + curated.length / 6)) : 0;
  const genSeen: Q[] = []; const genSeenKeys = new Set<string>();
  const maxRolls = Math.min(n * 12 + 40, 400); // tight cap on generator re-rolls
  while (out.length < n && guard++ < maxRolls) {
    const useGen = gens.length && (ci >= freshCur.length || r() < wantGenFrac);
    if (useGen) {
      const g = pick(r, gens); const d = o.graded ? (([1, 1, 2, 2, 3] as const)[Math.min(4, Math.floor((out.length / Math.max(1, n)) * 5))]) : genD(r, o.level);
      let q: Q | null = null; try { q = finalizeId(g.g.gen(r, d)); } catch { q = null; } if (q && q.sub !== g.sub) q.sub = g.sub;
      if (!q || q.ans < 0 || q.opts.length < 2 || taken(q)) { stale++; }
      else if (isSeen(q)) { stale++; if (!genSeenKeys.has(fp(q))) { genSeenKeys.add(fp(q)); genSeen.push(q); } }
      else { take(q); stale = 0; continue; }
      // generators keep producing seen/duplicate questions: their unseen space is exhausted for now → use fresh curated, else stop
      if (stale > 10) { if (ci < freshCur.length) { const c = freshCur[ci++]; if (!taken(c.q)) take(c.q); stale = 0; } else break; }
      continue;
    }
    if (ci < freshCur.length) { const c = freshCur[ci++]; if (!taken(c.q)) take(c.q); continue; }
    break;
  }
  // unseen engine share came up short → top up from fresh curated/generated of the engine filters is not possible; try the normal pool once more
  if (out.length < n && engineShare && (freshCur.length > ci || gens.length)) {
    let g2 = 0;
    while (out.length < n && g2++ < Math.min(n * 10, 200)) {
      if (ci < freshCur.length) { const c = freshCur[ci++]; if (!taken(c.q)) take(c.q); continue; }
      if (!gens.length) break;
      const g = pick(r, gens); let q: Q | null = null; try { q = finalizeId(g.g.gen(r, genD(r, o.level))); } catch { q = null; }
      if (q && !taken(q) && !isSeen(q) && q.ans >= 0 && q.opts.length >= 2) take(q);
    }
  }
  // LRU fallback: oldest-seen curated first, then oldest-seen generated
  if (out.length < n && !o.noCycle) {
    for (const c of oldCur) { if (out.length >= n) break; if (!taken(c.q)) take(c.q, true); }
    genSeen.sort((a, b) => age(a) - age(b));
    for (const q of genSeen) { if (out.length >= n) break; if (!taken(q)) take(q, true); }
  }
  // still short (e.g. engine-only section exhausted): allow seen engine questions via LRU
  if (out.length < n && !o.noCycle && engineShare && !srcs.length) {
    for (const f of engineF) { if (out.length >= n) break; const more = fromEngine(f, n - out.length, o.level, o.seed + 104729, used, new Set(), { ...o, strict: false }); more.forEach((q) => { used.add(q.id); out.push(q); if (isSeen(q) && o.cyc) o.cyc.n++; }); }
  }
  if (o.graded) out.sort((a, b) => a.d - b.d);
  return out;
}
/** Ids of curated items that match the filters (the only questions whose order depends on a user's "seen" history). */
export function curatedIds(filters: Filter[]): Set<string> {
  const normalF = filters.filter((f) => !(f.subject === 'bankr' || f.subject === 'bankq'));
  const out = new Set<string>(); for (const s of SOURCES) if (s.kind === 'cur' && normalF.some((f) => matches(s, f))) out.add(finalizeId(fromCur(s as Extract<Source, { kind: 'cur' }>, mulberry32(1))).id);
  return out;
}
export function availableCount(filters: Filter[]): { curated: number; generated: boolean } {
  const srcs = SOURCES.filter((s) => filters.some((f) => matches(s, f)));
  return { curated: srcs.filter((s) => s.kind === 'cur').length, generated: srcs.some((s) => s.kind === 'gen') || filters.some((f) => f.subject === 'bankr' || f.subject === 'bankq') };
}
export const ALL_GENS = GENS; export const ALL_SETS = SETS;

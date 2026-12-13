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
const GENS: GenDef[] = [...QUANT, ...REASONING, ...MATHS, ...PHYSICS, ...CHEMISTRY, ...CS, ...FACTS, ...ENGG, ...MORE, ...HARD];
const SETS: CSet[] = [...CUR_SCI, ...CUR_GK, ...CUR_PRO, ...CUR_DEEP, ...CUR_DEEP2, ...CUR_DEEP3, ...CUR_DEEP4, ...CUR_POLICE];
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
  if (level === 'Exam-level') return x < 0.15 ? 1 : x < 0.6 ? 2 : 3;
  return x < 0.35 ? 2 : 3;
}

export interface Filter { subject: string; topics?: string[]; subs?: string[] }
const matches = (s: { subject: string; topic: string; sub: string }, f: Filter) => s.subject === f.subject && (!f.topics?.length || f.topics.includes(s.topic)) && (!f.subs?.length || f.subs.includes(s.sub));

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

/** Take n questions from engine pool for a filter, keeping passage groups intact. */
function fromEngine(f: Filter, n: number, level: Level, seed: number, used: Set<string>): Q[] {
  const out: Q[] = []; let k = 0;
  while (out.length < n && k < 4) {
    const pool = engineQs(seed + k * 7919, level).filter((q) => q.subject === f.subject && (!f.topics?.length || f.topics.includes(q.topic)) && !used.has(q.id));
    // groups first, then singles
    const groups: Record<string, Q[]> = {}; const singles: Q[] = [];
    for (const q of pool) { const g = (q as Q & { group?: string }).group; if (g) (groups[g] ||= []).push(q); else singles.push(q); }
    for (const g of Object.values(groups)) if (out.length + g.length <= n) { g.forEach((q) => { used.add(q.id); out.push(q); }); }
    for (const q of singles) { if (out.length >= n) break; used.add(q.id); out.push(q); }
    k++;
  }
  return out;
}

export interface PickOpts { level: Level; seed: number; seen?: Set<string>; used?: Set<string>; graded?: boolean }
/** Draw n unique questions matching any of the filters. */
export function drawQuestions(filters: Filter[], n: number, o: PickOpts): Q[] {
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
  const scored = shuffle(r, curated).map((s) => { const d = s.set.items[s.i][3] ?? 2; const id = finalizeId(fromCur(s, mulberry32(1))).id; return { s, id, score: (o.seen?.has(id) ? 10 : 0) + Math.abs(d - target) * (o.level === 'Hard' ? 1.5 : 1) + r() * 1.2 }; }).sort((a, b) => a.score - b.score);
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

// Core types and helpers shared by the question bank, paper builder and UI.
export type Level = 'Easy' | 'Moderate' | 'Exam-level' | 'Hard';
export const LEVELS: Level[] = ['Easy', 'Moderate', 'Exam-level', 'Hard'];
/** Exam-level papers mix question difficulties instead of using one level: share of Easy / Moderate / Hard. */
export const EXAM_MIX: [number, number, number] = [10, 35, 55];
export const LEVEL_NOTE: Record<Level, string> = {
  Easy: 'Concept-building: direct questions, smaller numbers, one step.',
  Moderate: 'Standard practice: mostly two-step questions with fair options.',
  'Exam-level': 'Closest to the real paper: weighted towards hard — about 4 in 10 quant, reasoning and maths questions are multi-step, with close options and trap answers.',
  Hard: 'Tougher than the real exam: multi-step, trap options, tighter numbers.',
};
export const lvlNum = (l: Level): 1 | 2 | 3 => (l === 'Easy' ? 1 : l === 'Moderate' || l === 'Exam-level' ? 2 : 3);

export interface DataTable { title: string; columns: string[]; rows: string[][]; chart?: 'bar' | 'line' | 'pie'; total?: number }

export interface Q {
  id: string;          // stable id (hash of subject+text) for de-duplication and "seen" tracking
  subject: string;     // subject id, e.g. 'physics'
  topic: string;
  sub: string;         // subtopic
  d: 1 | 2 | 3;        // difficulty of this question
  q: string;
  opts: string[];
  ans: number;
  exp: string[];       // step-by-step explanation (standard method)
  alt?: Method[];      // other ways to solve it (shortcut, elimination, visual)
  tip?: string;
  trap?: string;
  passageTitle?: string;
  passage?: string;
  table?: DataTable;
  /** For generated numeric questions: an independent JS expression whose value must equal the correct option (checked by scripts/verify-platform.ts). */
  expr?: string;
  src?: 'gen' | 'bank' | 'fact' | 'rrb' | 'ai';
  /** AI questions only: 1 = answer key confirmed by an independent second AI pass. */
  aiv?: 1;
  group?: string;      // questions sharing a passage/table
}

export type RNG = () => number;
export function mulberry32(seed: number): RNG {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export const ri = (r: RNG, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
export const pick = <T,>(r: RNG, arr: readonly T[]): T => arr[Math.floor(r() * arr.length)];
export function shuffle<T>(r: RNG, arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function gcd(a: number, b: number): number { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
export const round = (n: number, dp = 2) => Math.round(n * 10 ** dp) / 10 ** dp;
/** Display a marking value: 1/3 → "1/3", 2/3 → "2/3", otherwise the shortest decimal form (up to 4 dp). Repeating values such as 30/35 (0.857142…) are rounded to 2 decimals. */
export function fmtMark(x: number): string {
  for (const [v, t] of [[1 / 3, '1/3'], [2 / 3, '2/3'], [1 / 6, '1/6']] as [number, string][]) if (Math.abs(x - v) < 1e-9) return t;
  const r2 = Math.round(x * 100) / 100; if (Math.abs(r2 - x) < 1e-9) return String(r2);
  const r4 = Math.round(x * 10000) / 10000; if (Math.abs(r4 - x) < 1e-9) return String(r4);
  return String(r2);
}
export function fmt(n: number, dp = 2): string {
  const v = round(n, dp);
  return Object.is(v, -0) ? '0' : String(v);
}
export function frac(n: number, d: number): string {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1; n /= g; d /= g;
  return d === 1 ? String(n) : `${n}/${d}`;
}

export interface Method { name: string; steps: string[] }
export interface Draft { alt?: Method[]; subject: string; topic: string; sub: string; d: 1 | 2 | 3; q: string; exp: string[]; tip?: string; trap?: string; expr?: string; passage?: string; passageTitle?: string; table?: DataTable }

/** Build a 4/5 option MCQ. Distractors are de-duplicated and never equal the answer. */
export function mcq(r: RNG, b: Draft, correct: string, wrong: string[], n = 4, src: Q['src'] = 'gen'): Q {
  const seen = new Set([correct]);
  const w: string[] = [];
  for (const x of wrong) if (x && !seen.has(x) && w.length < n - 1) { seen.add(x); w.push(x); }
  for (const x of ['None of these', 'Cannot be determined', 'Both A and B', 'Data insufficient']) if (w.length < n - 1 && !seen.has(x)) { seen.add(x); w.push(x); }
  const opts = shuffle(r, [correct, ...w]);
  return { id: '', ...b, opts, ans: opts.indexOf(correct), src };
}

/** Numeric MCQ: distractors from traps first, then nearby values. */
export function num(r: RNG, b: Draft, ans: number, traps: number[] = [], f: (n: number) => string = (n) => fmt(n), step?: number): Q {
  const st = step ?? Math.max(1, Math.round(Math.abs(ans) * 0.1)) * (Number.isInteger(ans) ? 1 : 1);
  const out: string[] = [];
  const A = f(ans);
  const push = (v: number) => { if (!isFinite(v)) return; const s = f(v); if (s !== A && !out.includes(s) && (ans <= 0 || v > 0)) out.push(s); };
  traps.forEach(push);
  for (const o of shuffle(r, [1, -1, 2, -2, 3, -3, 4, 5, -4, 6])) { if (out.length >= 6) break; push(ans + o * st); }
  return mcq(r, b, A, shuffle(r, out.slice(0, 2)).concat(out.slice(2)), 4);
}

export type Gen = (r: RNG, d: 1 | 2 | 3) => Q;
export interface GenDef { subject: string; topic: string; sub: string; gen: Gen; levels?: (1 | 2 | 3)[] }

export const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
export const sup = (n: number) => String(n).split('').map((c) => (c === '-' ? '⁻' : SUP[+c])).join('');

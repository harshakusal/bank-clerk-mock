import { subWays } from './subways';
// "N ways to solve": merges the standard explanation, generator-supplied alternative methods and
// methods computed from the question's verified expression (estimation, digit-sum, unit-digit),
// then estimates a time for each and marks the fastest.
import type { Q } from './core';

export type WayKind = 'standard' | 'shortcut' | 'elimination' | 'check' | 'visual';
export interface Way { name: string; kind: WayKind; steps: string[]; secs: number; fastest?: boolean; computed?: boolean }

export const KIND_LABEL: Record<WayKind, string> = { standard: 'Conventional', shortcut: 'Shortcut', elimination: 'Options / approximation', check: 'Digit check', visual: 'Visual / diagram' };
export const KIND_COLOR: Record<WayKind, string> = { standard: '#6366f1', shortcut: '#10b981', elimination: '#f59e0b', check: '#0ea5e9', visual: '#d946ef' };

export function classify(name: string): WayKind {
  const n = name.toLowerCase();
  if (/digit|casting|nine|unit trick/.test(n)) return 'check';
  if (/eliminat|option|approx|estimat|back.?solv|substitut|plug|range/.test(n)) return 'elimination';
  if (/diagram|venn|tree|draw|graph|visual|number line|grid|table|picture|map|axes/.test(n)) return 'visual';
  if (/standard|conventional|formula$|step.?by.?step|long|algebra|direct calc/.test(n)) return 'standard';
  if (/short|trick|quick|fast|mental|assume|take 100|fraction|lcm|alligation|ratio|multiplier|successive|one.?line|units|split|pattern|triple|product over|per.?year|middle|sum.?product|spotting|rule|view/.test(n)) return 'shortcut';
  return 'standard';
}
const BASE: Record<WayKind, number> = { standard: 40, shortcut: 18, elimination: 22, check: 15, visual: 35 };
export const estimate = (kind: WayKind, steps: number, d: number = 2) => Math.round((BASE[kind] + Math.max(0, steps - 2) * 6) * (0.75 + 0.15 * d) / 5) * 5;
export const fmtSecs = (s: number) => (s >= 60 ? `~${Math.round(s / 6) / 10} min` : `~${s}s`);

// ---------- computed methods from q.expr ----------
const NUM = /(\d+(?:\.\d+)?)/g;
const evalExpr = (e: string): number => { if (!/^[\d\s+\-*/().,%Mathabsqrtpowroundfloorceil]*$/.test(e)) return NaN; try { return Number(Function('"use strict";return (' + e + ')')()); } catch { return NaN; } };
export function optionValue(o: string): number { const m = o.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/); if (!m) return NaN; if (/[a-z]{3,}/i.test(o.replace(/₹|rs\.?|%|cm|m²|m³|km\/h|km|kg|hrs?|hours?|days?|minutes?|min|years?|yrs?|sec|seconds?|units?|litres?|l\b|m\b|g\b|°/gi, ''))) return NaN; const fr = o.match(/^\s*(-?\d+)\s*\/\s*(\d+)\s*$/); return fr ? +fr[1] / +fr[2] : +m[0]; }
const sig2 = (x: number) => { if (x === 0 || !Number.isFinite(x)) return x; const p = Math.pow(10, Math.floor(Math.log10(Math.abs(x))) - 1); return Math.round(x / p) * p; };
const nice = (x: number) => (Math.abs(x) >= 100 ? String(Math.round(x)) : String(Math.round(x * 100) / 100));
const L = 'ABCDE';

function estimationWay(q: Q): Way | null {
  if (!q.expr) return null; const exact = evalExpr(q.expr); const vals = q.opts.map(optionValue);
  if (!Number.isFinite(exact) || vals.some((v) => !Number.isFinite(v)) || new Set(vals).size !== vals.length) return null;
  const changed: string[] = [];
  const rough = q.expr.replace(NUM, (m) => { const v = +m; if (v <= 12 || v === 100 || v === 1000) return m; const r = sig2(v); if (r !== v && changed.length < 3) changed.push(`${m} → ${nice(r)}`); return String(r); });
  if (!changed.length) return null;
  const E = evalExpr(rough); const V = vals[q.ans]; if (!Number.isFinite(E) || V === 0) return null;
  const err = Math.abs(E - V); if (err / Math.abs(V) > 0.08) return null;
  const others = vals.filter((_, i) => i !== q.ans); if (!others.every((o) => Math.abs(o - E) > Math.max(2.5 * err, 0.04 * Math.abs(V)))) return null;
  return { name: 'Approximate & eliminate', kind: 'elimination', steps: [`Round the numbers to easy values: ${changed.join(', ')}.`, `Quick rough answer ≈ ${nice(E)}.`, `Compare with the options: ${q.opts.map((o, i) => `${L[i]}) ${o}`).join(', ')}.`, `Only option ${L[q.ans]} (${q.opts[q.ans]}) is close to ${nice(E)} — the rest are far off. Answer: ${L[q.ans]}.`], secs: 0, computed: true };
}
const mod9 = (n: number) => ((n % 9) + 9) % 9;
const dsum = (n: number): number => { const s = String(Math.abs(Math.trunc(n))).split('').reduce((a, c) => a + +c, 0); return s >= 10 ? dsum(s) : s; };
function digitSumWay(q: Q): Way | null {
  const e = q.expr; if (!e || !/^[\d\s+\-*()]+$/.test(e) || !/[*]/.test(e)) return null;
  const vals = q.opts.map(optionValue); if (vals.some((v) => !Number.isInteger(v))) return null;
  const exact = evalExpr(e); if (exact !== vals[q.ans]) return null;
  const want = mod9(evalExpr(e.replace(/\d+/g, (m) => String(mod9(+m)))));
  const matches = vals.map((v) => mod9(v) === want); if (matches.filter(Boolean).length !== 1 || !matches[q.ans]) return null;
  const nums = (e.match(/\d+/g) || []).slice(0, 4);
  return { name: 'Digit-sum check (casting out nines)', kind: 'check', steps: [`Find the digit sum of each number: ${nums.map((n) => `${n} → ${dsum(+n)}`).join(', ')}.`, `Do the same operations on the digit sums and reduce to one digit: result → ${want === 0 ? 9 : want}.`, `Digit sums of the options: ${vals.map((v, i) => `${L[i]}) ${dsum(v) || 9}`).join(', ')}.`, `Only option ${L[q.ans]} matches. Answer: ${L[q.ans]}.`], secs: 0, computed: true };
}
function unitDigitWay(q: Q): Way | null {
  const e = q.expr; if (!e || !/^[\d\s*()]+$/.test(e) || !e.includes('*')) return null;
  const vals = q.opts.map(optionValue); if (vals.some((v) => !Number.isInteger(v))) return null;
  if (evalExpr(e) !== vals[q.ans]) return null;
  const units = vals.map((v) => Math.abs(v) % 10); if (new Set(units).size !== units.length) return null;
  const nums = e.match(/\d+/g) || []; const u = nums.reduce((a, n) => (a * (+n % 10)) % 10, 1);
  return { name: 'Unit-digit check', kind: 'check', steps: [`Multiply only the last digits: ${nums.map((n) => +n % 10).join(' × ')} → last digit ${u}.`, `Options end in: ${vals.map((v, i) => `${L[i]}) ${Math.abs(v) % 10}`).join(', ')}.`, `Only option ${L[q.ans]} ends in ${u}. Answer: ${L[q.ans]}.`], secs: 0, computed: true };
}

/** All ways to solve a question, fastest first-marked. */
export function waysFor(q: Q): Way[] {
  const out: Way[] = [{ name: 'Step-by-step', kind: 'standard', steps: q.exp, secs: 0 }];
  for (const m of q.alt || []) out.push({ name: m.name, kind: classify(m.name), steps: m.steps, secs: 0 });
  if (q.tip && !(q.alt || []).length) out.push({ name: 'Quick trick', kind: 'shortcut', steps: [q.tip], secs: 0 });
  for (const w of subWays(q)) if (!out.some((x) => x.name === w.name)) out.push(w);
  for (const f of [estimationWay, digitSumWay, unitDigitWay]) { try { const w = f(q); if (w && !out.some((x) => x.kind === w.kind && x.name === w.name)) out.push(w); } catch { /* skip */ } }
  out.forEach((w) => { w.secs = estimate(w.kind, w.steps.length, q.d); });
  if (out.length > 1) { const best = out.reduce((a, b) => (b.secs < a.secs ? b : a)); best.fastest = true; }
  return out;
}
/** Same treatment for lesson methods (topic level). */
export function lessonWays(methods: { name: string; how: string[] }[]): Way[] {
  const out = methods.map((m) => { const kind = classify(m.name); return { name: m.name, kind, steps: m.how, secs: estimate(kind, m.how.length) } as Way; });
  if (out.length > 1) { const best = out.reduce((a, b) => (b.secs < a.secs ? b : a)); best.fastest = true; }
  return out;
}

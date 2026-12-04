// Extra, topic-specific ways to solve generated questions. Each method parses the question,
// computes its own answer, and is shown ONLY if that answer lands uniquely on the answer key.
import type { Q } from './core';
import type { Way } from './methods';

const L = 'ABCDE';
const val = (o: string) => { const m = o.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/); return m ? +m[0] : NaN; };
/** index of the single option equal (within tol) to v — or -1 */
function hit(q: Q, v: number, tol = 0.011): number { const idx = q.opts.map((o, i) => (Math.abs(val(o) - v) <= tol * Math.max(1, Math.abs(v)) ? i : -1)).filter((i) => i >= 0); return idx.length === 1 ? idx[0] : -1; }
const nearest = (q: Q, v: number, gap = 0.06): number => { const ds = q.opts.map((o) => Math.abs(val(o) - v)); if (ds.some((d) => !Number.isFinite(d))) return -1; const s = [...ds].sort((a, b) => a - b); return s[1] - s[0] > gap * Math.max(1, Math.abs(v)) ? ds.indexOf(s[0]) : -1; };
const W = (q: Q, i: number, name: string, kind: Way['kind'], steps: string[]): Way | null => (i === q.ans ? { name, kind, steps: [...steps, `That is option ${L[i]} (${q.opts[i]}). Answer: ${L[i]}.`], secs: 0, computed: true } : null);
const POS = (c: string) => c.charCodeAt(0) - 64;
const r2 = (x: number) => Math.round(x * 100) / 100;

type F = (q: Q, m: RegExpMatchArray) => Way | null;
const RULES: { sub: string; re: RegExp; f: F }[] = [
  { sub: 'Position in a row', re: /(\d+)th from the left and (\d+)th from the right/, f: (q, m) => { const p = +m[1], s = +m[2]; return W(q, hit(q, p + s - 1), 'Draw the row', 'visual', [`Sketch: [${p - 1} people] — Riya — [${s - 1} people].`, `Left of Riya: ${p} − 1 = ${p - 1}. Right of Riya: ${s} − 1 = ${s - 1}.`, `Total = ${p - 1} + 1 + ${s - 1} = ${p + s - 1}.`]); } },
  { sub: 'Letter-number coding', re: /sum of its letters, what is the code for ([A-Z]+)\?/, f: (q, m) => { const w = m[1]; const s = w.split('').reduce((a, c) => a + POS(c), 0); return W(q, hit(q, s), 'EJOTY anchors', 'shortcut', ['Remember EJOTY: E = 5, J = 10, O = 15, T = 20, Y = 25. Count a step or two from the nearest anchor.', w.split('').map((c) => `${c} = ${POS(c)}`).join(', ') + '.', `Add: ${s}.`]); } },
  { sub: 'Number analogy', re: /^(\d+) : (\d+) :: (\d+) : \?/, f: (q, m) => { const a = +m[1], fa = +m[2], b = +m[3];
      const rules: [string, (x: number) => number][] = [['n²', (x) => x * x], ['n³', (x) => x ** 3], ['n² + 1', (x) => x * x + 1], ['n² − n', (x) => x * x - x], ['2n + 3', (x) => 2 * x + 3], ['n(n + 1)', (x) => x * (x + 1)]];
      const fit = rules.filter(([, f]) => f(a) === fa); const outs = Array.from(new Set(fit.map(([, f]) => f(b)))); if (outs.length !== 1) return null;
      return W(q, hit(q, outs[0]), 'Test common rules', 'elimination', [`Try the usual rules on ${a} → ${fa}: ${rules.map(([t, f]) => `${t} gives ${f(a)}`).join('; ')}.`, `Only ${fit.map(([t]) => t).join(' / ')} fits${fit.length > 1 ? ' (they agree on the answer)' : ''}.`, `Apply it to ${b}: ${outs[0]}.`]); } },
  { sub: 'Geometric progression', re: /first (\d+) terms of the GP (\d+), (\d+),/, f: (q, m) => { const n = +m[1], a = +m[2], r = +m[3] / +m[2]; if (n > 7 || !Number.isInteger(r)) return null; const t = Array.from({ length: n }, (_, i) => a * r ** i); const s = t.reduce((x, y) => x + y, 0);
      return W(q, hit(q, s), 'Write the terms and add', 'standard', [`Multiply by ${r} each time: ${t.join(', ')}.`, `Add them: ${t.join(' + ')} = ${s}.`]); } },
  { sub: 'Laws of logs', re: /log₍(\d+)₎\((\d+) × (\d+)\)/, f: (q, m) => { const b = +m[1]; const ex = (n: number) => { let k = 0; while (n > 1 && n % b === 0) { n /= b; k++; } return n === 1 ? k : NaN; }; const e1 = ex(+m[2]), e2 = ex(+m[3]); if (!Number.isFinite(e1) || !Number.isFinite(e2)) return null;
      return W(q, hit(q, e1 + e2), 'Write as powers', 'shortcut', [`${m[2]} = ${b}^${e1} and ${m[3]} = ${b}^${e2}.`, `Product = ${b}^(${e1} + ${e2}) = ${b}^${e1 + e2}.`, `So log base ${b} = ${e1 + e2}.`]); } },
  { sub: 'Modulus & operations', re: /z = (-?\d+) ([+−-]) (\d+)i/, f: (q, m) => { const a = Math.abs(+m[1]), b = +m[3]; for (const [x, y, z] of [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]) { for (const [p, s] of [[a, b], [b, a]]) { const k = p / x; if (Number.isInteger(k) && s === k * y) return W(q, hit(q, k * z), 'Pythagorean triple', 'shortcut', [`|z| is the hypotenuse of a right triangle with sides ${a} and ${b}.`, `${a}, ${b} = ${k} × (${x}, ${y}) — ${x === 8 ? "an" : "a"} ${x}-${y}-${z} triple.`, `So |z| = ${k} × ${z} = ${k * z}.`]); } } return null; } },
  { sub: 'Mirrors & lenses', re: /placed (\d+) cm in front of a convex lens of focal length (\d+)/, f: (q, m) => { const u = +m[1], f = +m[2]; if (u === f) return null; const v = (u * f) / (u - f);
      return W(q, hit(q, v, 0.02), 'Direct formula v = uf/(u − f)', 'shortcut', [`For a convex lens with the object distance u = ${u} cm (as a positive number) and focal length f = ${f} cm: v = uf/(u − f).`, `v = ${u} × ${f} / (${u} − ${f}) = ${u * f}/${u - f} = ${r2(v)} cm.`]); } },
  { sub: 'F = ma & friction', re: /A (\d+(?:\.\d+)?) kg block on a rough floor \(μ = (\d+(?:\.\d+)?)\) must accelerate at (\d+(?:\.\d+)?) m\/s²/, f: (q, m) => { const M = +m[1], mu = +m[2], a = +m[3]; const F = M * (a + mu * 10);
      return W(q, hit(q, F), 'Take m common', 'shortcut', [`F = ma + μmg = m(a + μg), with g = 10.`, `a + μg = ${a} + ${mu} × 10 = ${r2(a + mu * 10)}.`, `F = ${M} × ${r2(a + mu * 10)} = ${r2(F)} N.`]); } },
  { sub: 'Pendulum & spring', re: /simple pendulum of length (\d+(?:\.\d+)?) m\. \(g = 9\.8/, f: (q, m) => { const Lm = +m[1]; const T = 2 * Math.sqrt(Lm); const i = nearest(q, T, 0.15);
      return W(q, i, 'T ≈ 2√L estimate', 'elimination', ['With g ≈ 9.8, 2π/√g ≈ 2.007 — so T ≈ 2√L seconds.', `T ≈ 2 × √${Lm} = ${r2(T)} s.`, 'Pick the option closest to it.']); } },
  { sub: 'pH of strong acids/bases', re: /10⁻(\d) M solution of (HCl|NaOH)/, f: (q, m) => { const e = +m[1]; const acid = m[2] === 'HCl'; const pH = acid ? e : 14 - e;
      return W(q, hit(q, pH), 'Read the exponent', 'shortcut', [acid ? `For a strong acid at 10⁻ⁿ M, pH = n.` : `For a strong base at 10⁻ⁿ M, pH = 14 − n.`, `Here n = ${e}, so pH = ${pH}.`, `Sense-check: ${acid ? 'an acid must have pH below 7' : 'a base must have pH above 7'}.`]); } },
  { sub: 'Trees & graphs counting', re: /full binary tree has (\d+) internal nodes/, f: (q, m) => { const n = +m[1]; return W(q, hit(q, n + 1), 'Grow a small tree', 'visual', ['Draw tiny full binary trees: 1 internal node → 2 leaves; 2 internal → 3 leaves; 3 internal → 4 leaves.', 'Each new internal node turns one leaf into two, adding exactly one leaf. So leaves = internal + 1.', `Leaves = ${n} + 1 = ${n + 1}.`]); } },
  { sub: 'Selections & arrangements', re: /committee of (\d+) be chosen from (\d+) people/, f: (q, m) => { const r = +m[1], n = +m[2]; const k = Math.min(r, n - r); let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
      return W(q, hit(q, c), 'Use nCr = nC(n−r)', 'shortcut', [`Choosing ${r} to sit IN is the same as choosing ${n - r} to stay OUT: ${n}C${r} = ${n}C${n - r}.`, `Use the smaller one, ${n}C${k} = ${Array.from({ length: k }, (_, i) => n - i).join('×') || 1} / ${k}! = ${c}.`]); } },
  { sub: 'Table', re: /percent did the/, f: (q) => { const mm = q.expr?.match(/^\((\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)\)\/(\d+(?:\.\d+)?)\*100$/); if (!mm || mm[2] !== mm[3]) return null; const n = +mm[1], o = +mm[2]; const v = (n / o - 1) * 100;
      return W(q, hit(q, v, 0.002), 'Ratio method', 'shortcut', [`Divide new by old: ${n} ÷ ${o} = ${(n / o).toFixed(4)}.`, `Subtract 1 and × 100: ${r2(v)}%.`]); } },
  { sub: 'BODMAS', re: /Simplify/, f: (q) => { const e = q.expr; if (!e || !/^[\d\s+\-*/]+$/.test(e)) return null; const terms = e.replace(/\s/g, '').split(/(?=[+-])/); if (terms.length < 2) return null;
      let tot = 0; const shown: string[] = []; for (const t of terms) { const v = Number(Function('"use strict";return (' + t + ')')()); if (!Number.isFinite(v)) return null; tot += v; shown.push(`${t.replace(/^\+/, '').replace(/^-/, '−').replace(/\*/g, '×').replace(/\//g, '÷')} → ${r2(v)}`); }
      return W(q, hit(q, tot), 'Split into terms', 'shortcut', ['Break the expression at every + and − sign; work out each piece on its own.', shown.join(';  ') + '.', `Add the pieces: ${r2(tot)}.`]); } },
];

export function subWays(q: Q): Way[] {
  const out: Way[] = [];
  for (const R of RULES) { if (q.sub !== R.sub) continue; const m = q.q.match(R.re); if (!m) continue; try { const w = R.f(q, m); if (w) out.push(w); } catch { /* skip */ } }
  return out;
}

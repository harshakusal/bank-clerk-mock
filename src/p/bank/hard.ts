// Exam-level generators (added 2026-12-05 evening): data sufficiency and multi-step arithmetic with trap options.
// Trap options come from the usual mistakes (adding discounts, forgetting to halve, using annual instead of
// half-yearly interest...). Every numeric question declares `expr`, so scripts/verify-platform.ts re-computes
// the keyed answer independently.
import { type GenDef, type Draft, type RNG, type Q, ri, pick, num, fmt, mcq } from '../core';

const mk = (subject: string, topic: string, sub: string) => (d: 1 | 2 | 3, q: string, exp: string[], extra: Partial<Draft> = {}): Draft => ({ subject, topic, sub, d, q, exp, ...extra });
const G = (subject: string, topic: string, sub: string, gen: (r: RNG, d: 1 | 2 | 3, D: ReturnType<typeof mk>) => Q, levels?: (1 | 2 | 3)[]): GenDef => ({ subject, topic, sub, gen: (r, d) => gen(r, d, mk(subject, topic, sub)), levels });

const DS_OPTS = ['Statement I alone is sufficient, but Statement II alone is not', 'Statement II alone is sufficient, but Statement I alone is not', 'Either Statement I alone or Statement II alone is sufficient', 'Both statements together are sufficient, but neither alone is', 'Both statements together are not sufficient'];
const DS_HEAD = 'Each question below has two statements. Decide whether the data in the statements is sufficient to answer the question.';
const ds = (r: RNG, D: Draft, k: 0 | 1 | 2 | 3 | 4): Q => mcq(r, D, DS_OPTS[k], DS_OPTS.filter((_, i) => i !== k), 5);
const money = (x: number) => `₹${fmt(x, 2)}`;
const pct = (x: number) => `${fmt(x, 2)}%`;

export const HARD: GenDef[] = [
  G('quant', 'Data Sufficiency', 'Two statements', (r, d, D) => {
    const x = ri(r, 3, 19), y = ri(r, 2, 15); const S = x + y, Df = x - y;
    const type = d === 3 ? ri(r, 0, 5) : ri(r, 0, 4);
    const q = (I: string, II: string) => `${DS_HEAD}\n\nWhat is the value of x?\nI. ${I}\nII. ${II}`;
    if (type === 0) return ds(r, D(d, q(`x + y = ${S}`, `x − y = ${Df}`), [`I alone has two unknowns; II alone also has two unknowns.`, `Together: adding gives 2x = ${S + Df}, so x = ${x}. Both are needed.`], { trap: 'Each statement alone has two unknowns.' }), 3);
    if (type === 1) { const a = ri(r, 2, 6), c = a * x - 7; return ds(r, D(d, q(`${a}x − 7 = ${c}`, `x + y = ${S}`), [`I: ${a}x = ${c + 7}, so x = ${x}. Sufficient.`, 'II has two unknowns, so it is not sufficient.']), 0); }
    if (type === 2) { const a = ri(r, 2, 6), c = a * x + 5; return ds(r, D(d, q(`x + 2y = ${x + 2 * y}`, `${a}x + 5 = ${c}`), ['I has two unknowns, so it is not sufficient.', `II: ${a}x = ${c - 5}, so x = ${x}. Sufficient.`]), 1); }
    if (type === 3) { const a = ri(r, 2, 5); return ds(r, D(d, q(`${a}x = ${a * x}`, `x/${2} + 3 = ${fmt(x / 2 + 3)}`), [`I: x = ${a * x}/${a} = ${x}.`, `II: x/2 = ${fmt(x / 2)}, so x = ${x}. Each alone is enough.`]), 2); }
    if (type === 4) return ds(r, D(d, q(`x + y = ${S}`, `3x + 3y = ${3 * S}`), ['II is just I multiplied by 3, so together they are still one equation in two unknowns.'], { trap: 'Two statements are not two equations if one is a multiple of the other.' }), 4);
    // d3 trap: square root has two signs
    const sq = x * x; const both = r() < 0.5;
    return both ? ds(r, D(d, q(`x² = ${sq}`, 'x is a positive integer'), [`I: x = ±${x}, so not unique.`, 'II alone gives no value.', `Together: x = ${x}. Both are needed.`], { trap: `x² = ${sq} gives two values, +${x} and −${x}.` }), 3)
      : ds(r, D(d, q(`x² = ${sq}`, `x + y = ${S}`), [`I: x = ±${x}, not unique.`, 'II has two unknowns.', `Together: x can still be ${x} (y = ${y}) or −${x} (y = ${S + x}). Not sufficient.`], { trap: 'Many pick "Statement I alone" — but a square has two roots.' }), 4);
  }, [2, 3]),
  G('quant', 'Data Sufficiency', 'Ages & numbers', (r, d, D) => {
    const b = ri(r, 12, 30), gap = ri(r, 2, 9); const a = b + gap; const k = ri(r, 3, 8);
    const head = `${DS_HEAD}\n\nWhat is the present age of A?`;
    const t = ri(r, 0, 2);
    if (t === 0) return ds(r, D(d, `${head}\nI. A is ${gap} years older than B.\nII. The sum of the present ages of A and B is ${a + b} years.`, ['I alone links A and B but gives no value.', 'II alone has two unknowns.', `Together: 2A − ${gap} = ${a + b} → A = ${a}. Both are needed.`]), 3);
    if (t === 1) return ds(r, D(d, `${head}\nI. ${k} years ago, A was ${a - k} years old.\nII. The ratio of the ages of A and B is ${a}:${b}.`, [`I: A = ${a - k} + ${k} = ${a}. Sufficient.`, 'II gives only a ratio, no actual age.'], { trap: 'A ratio alone never gives an actual age.' }), 0);
    return ds(r, D(d, `${head}\nI. The ratio of the ages of A and B is ${a}:${b}.\nII. B is ${gap} years younger than A.`, ['I alone is a ratio only; II alone is a difference only.', `Together: A − B = ${gap} and A:B = ${a}:${b} → one part = ${gap}/${gap} = 1 year, so A = ${a}.`]), 3);
  }, [2, 3]),
  G('quant', 'Arithmetic Word Problems', 'Multi-step with traps', (r, d, D) => {
    const t = d === 1 ? ri(r, 0, 1) : ri(r, 0, 4);
    if (t === 0) { // marked price, successive discounts
      const m = pick(r, [20, 25, 30, 40, 50]), a = pick(r, [10, 15, 20]), b = d === 1 ? 0 : pick(r, [5, 10, 12, 15]);
      const p = (1 + m / 100) * (1 - a / 100) * (1 - b / 100) * 100 - 100;
      const qs = b ? `A shopkeeper marks an article ${m}% above its cost price and then allows two successive discounts of ${a}% and ${b}%. Find his profit or loss percentage (a loss is shown as negative).` : `A shopkeeper marks an article ${m}% above its cost price and allows a discount of ${a}%. Find his profit percentage.`;
      return num(r, D(d, qs, [`Take CP = 100. MP = ${100 + m}.`, b ? `After ${a}%: ${fmt((100 + m) * (1 - a / 100))}; after ${b}%: ${fmt((100 + m) * (1 - a / 100) * (1 - b / 100))}.` : `SP = ${fmt((100 + m) * (1 - a / 100))}.`, `Profit % = ${pct(p)}.`], { expr: `(1+${m}/100)*(1-${a}/100)*(1-${b}/100)*100-100`, trap: 'Discounts and mark-ups cannot simply be added or subtracted.' }), p, [m - a - b, m - (a + b - (a * b) / 100), (m - a - b) * 1.1], pct, 0.5);
    }
    if (t === 1) { // replacement
      const V = pick(r, [40, 50, 60, 80, 100]), x = pick(r, [4, 5, 8, 10]), n = d === 1 ? 2 : pick(r, [2, 3]);
      const left = V * (1 - x / V) ** n;
      return num(r, D(d, `A container has ${V} litres of pure milk. ${x} litres are taken out and replaced with water. This is done ${n} times in all. How much milk is left?`, [`Each time the milk is multiplied by (1 − ${x}/${V}).`, `Milk left = ${V} × (1 − ${x}/${V})^${n} = ${fmt(left)} litres.`], { expr: `${V}*(1-${x}/${V})**${n}`, trap: `Removing ${x} L ${n} times is not ${n * x} L of milk — later removals contain water too.` }), left, [V - n * x, V * (1 - x / V) ** (n - 1), V - x], (v) => `${fmt(v, 2)} L`, Math.max(0.5, left * 0.03));
    }
    if (t === 2) { // boats
      const sb = ri(r, 10, 24), ss = ri(r, 2, 6); const up = sb - ss, dn = sb + ss; const D1 = up * dn / gcdN(up, dn) * pick(r, [1, 2]);
      const t1 = D1 / up, t2 = D1 / dn;
      return num(r, D(d, `A boat covers ${D1} km upstream in ${fmt(t1)} hours and the same distance downstream in ${fmt(t2)} hours. Find the speed of the stream (km/h).`, [`Upstream speed = ${D1}/${fmt(t1)} = ${up}; downstream = ${D1}/${fmt(t2)} = ${dn}.`, `Stream = (downstream − upstream)/2 = (${dn} − ${up})/2 = ${ss} km/h.`], { expr: `(${D1}/${t2}-${D1}/${t1})/2`, trap: 'Do not forget to halve the difference; the average of the two speeds is the boat speed, not the stream.' }), ss, [dn - up, sb, (dn + up) / 4], (v) => `${fmt(v)} km/h`, 1);
    }
    if (t === 3) { // half-yearly CI
      const P = pick(r, [8000, 10000, 12000, 16000, 20000]), R = pick(r, [8, 10, 12, 16, 20]), T = pick(r, [1, 1.5, 2]);
      const ci = P * (1 + R / 200) ** (2 * T) - P;
      return num(r, D(d, `Find the compound interest on ${money(P)} at ${R}% per annum for ${T} years if interest is compounded half-yearly.`, [`Half-yearly: rate ${R / 2}% per half-year, ${2 * T} periods.`, `CI = ${P} × (1 + ${R / 2}/100)^${2 * T} − ${P} = ${money(ci)}.`], { expr: `${P}*(1+${R}/200)**(${2 * T})-${P}`, trap: 'Halve the rate AND double the number of periods.' }), ci, [P * (1 + R / 100) ** T - P, (P * R * T) / 100, P * (1 + R / 200) ** T - P], money, Math.max(10, Math.round(ci * 0.02)));
    }
    // time & work with leaving partner
    const a = pick(r, [10, 12, 15, 18, 20]), b = pick(r, [15, 20, 24, 30, 36]), k = ri(r, 2, 5);
    if (a === b) return num(r, D(d, `A can finish a job in ${a} days. In how many days will A and an equally fast worker finish it together?`, [`Together they do 2/${a} per day → ${fmt(a / 2)} days.`], { expr: `${a}/2` }), a / 2, [a, a * 2], (v) => `${fmt(v)} days`, 1);
    const rest = 1 - k * (1 / a + 1 / b); const total = k + rest * b;
    if (rest <= 0) return num(r, D(d, `A can do a job in ${a} days and B in ${b} days. Working together, in how many days will they finish it?`, [`Together = 1/${a} + 1/${b} per day → ${fmt((a * b) / (a + b))} days.`], { expr: `${a}*${b}/(${a}+${b})` }), (a * b) / (a + b), [(a + b) / 2, a + b], (v) => `${fmt(v)} days`, 0.5);
    return num(r, D(d, `A can do a job in ${a} days and B in ${b} days. They start together, but A leaves after ${k} days. In how many days in total is the job finished?`, [`In ${k} days together they finish ${k} × (1/${a} + 1/${b}) = ${fmt(1 - rest, 4)}.`, `B finishes the remaining ${fmt(rest, 4)} alone in ${fmt(rest * b)} days.`, `Total = ${k} + ${fmt(rest * b)} = ${fmt(total)} days.`], { expr: `${k}+(1-${k}*(1/${a}+1/${b}))*${b}`, trap: 'The answer asks for total days, not only the days B worked alone.' }), total, [rest * b, (a * b) / (a + b), k + rest * a], (v) => `${fmt(v)} days`, 0.5);
  }),
  G('quant', 'Data Interpretation', 'Caselet (multi-step)', (r, d, D) => {
    const T = pick(r, [800, 1200, 1600, 2000, 2400]);
    const shares = pick(r, [[30, 25, 25, 20], [35, 20, 25, 20], [40, 25, 20, 15], [25, 30, 25, 20]]);
    const depts = ['HR', 'Sales', 'Finance', 'IT'];
    const wf = pick(r, [[1, 2], [2, 5], [3, 8]]); const wf2 = pick(r, [[1, 4], [3, 5], [1, 2]]); const wf3 = pick(r, [[1, 5], [2, 5], [3, 4]]); const wf4 = pick(r, [[1, 4], [1, 2], [2, 5]]);
    const ws = [wf, wf2, wf3, wf4]; const emp = shares.map((s) => (T * s) / 100);
    const women = emp.map((e, i) => (e * ws[i][0]) / ws[i][1]); const men = emp.map((e, i) => e - women[i]);
    const i = ri(r, 0, 3); let j = ri(r, 0, 3); if (j === i) j = (i + 1) % 4;
    const ans = Math.abs(men[i] - women[j]);
    const text = `A company has ${T} employees in four departments. ${depts.map((x, k) => `${x} has ${shares[k]}% of the employees`).join(', ')}. In HR, ${wf[0]}/${wf[1]} of the employees are women; in Sales ${wf2[0]}/${wf2[1]}; in Finance ${wf3[0]}/${wf3[1]}; and in IT ${wf4[0]}/${wf4[1]}.`;
    return num(r, D(d, `${text}\n\nWhat is the difference between the number of men in ${depts[i]} and the number of women in ${depts[j]}?`, [`${depts[i]}: ${emp[i]} employees, women ${fmt(women[i])}, men ${fmt(men[i])}.`, `${depts[j]}: ${emp[j]} employees, women ${fmt(women[j])}.`, `Difference = |${fmt(men[i])} − ${fmt(women[j])}| = ${fmt(ans)}.`], { expr: `Math.abs((${T}*${shares[i]}/100)*(1-${ws[i][0]}/${ws[i][1]})-(${T}*${shares[j]}/100)*${ws[j][0]}/${ws[j][1]})`, trap: 'Read carefully: men in one department, women in the other.' }), ans, [Math.abs(women[i] - women[j]), Math.abs(men[i] - men[j]), Math.abs(emp[i] - emp[j])], (v) => fmt(v), Math.max(2, Math.round(ans * 0.05)));
  }, [3]),
];
function gcdN(a: number, b: number): number { while (b) [a, b] = [b, a % b]; return a; }

import { type GenDef, type RNG, type Draft, ri, pick, num, mcq, gcd, lcm, fmt, frac, shuffle } from '../core';

const S = 'quant';
const D = (topic: string, sub: string, d: 1 | 2 | 3, q: string, exp: string[], extra: Partial<Draft> = {}): Draft => ({ subject: S, topic, sub, d, q, exp, ...extra });
const M = (name: string, ...steps: string[]) => ({ name, steps });
const rsF = (n: number) => `₹${fmt(n)}`;
const pc = (n: number) => `${fmt(n)}%`;

export const QUANT: GenDef[] = [
  // ---------- Percentages ----------
  { subject: S, topic: 'Percentages', sub: 'Percentage of a number', gen: (r, d) => {
    const p = d === 1 ? pick(r, [10, 20, 25, 50, 75]) : d === 2 ? pick(r, [12.5, 15, 35, 45, 62.5, 37.5]) : pick(r, [16.67, 33.33, 87.5, 14.28]);
    const base = d === 3 ? pick(r, [42, 84, 126, 168, 252]) * (p === 87.5 ? 8 : 1) : ri(r, 2, 30) * 40;
    const exact = p === 16.67 ? base / 6 : p === 33.33 ? base / 3 : p === 14.28 ? base / 7 : (p * base) / 100;
    const label = p === 16.67 ? '16⅔' : p === 33.33 ? '33⅓' : p === 14.28 ? '14²⁄₇' : fmt(p);
    const fr = p === 16.67 ? '1/6' : p === 33.33 ? '1/3' : p === 14.28 ? '1/7' : frac(p * 100, 10000);
    return num(r, D('Percentages', 'Percentage of a number', d, `What is ${label}% of ${base}?`, [`${label}% = ${fr}.`, `${fr} × ${base} = ${fmt(exact)}.`], { expr: `${fr === '1/6' ? base + '/6' : fr === '1/3' ? base + '/3' : fr === '1/7' ? base + '/7' : `${p}*${base}/100`}`, tip: 'Memorise fraction equivalents: 12.5% = 1/8, 16⅔% = 1/6, 37.5% = 3/8, 62.5% = 5/8, 87.5% = 7/8.', alt: [M('Fraction shortcut', `${label}% is the fraction ${fr}.`, `So the answer is ${base} × ${fr} = ${fmt(exact)}.`), M('Split method', `Find 10% (${fmt(base / 10)}) and 1% (${fmt(base / 100)}), then build ${label}% from them.`)] }), exact, [exact * 1.1, exact * 0.9, base - exact]);
  } },
  { subject: S, topic: 'Percentages', sub: 'Successive change', gen: (r, d) => {
    const item = pick(r, ['commodity price', 'town population', 'monthly salary', 'stock value', 'factory output', 'ticket fare']);
    if (d === 3) {
      // 3-step successive change or reverse original-value problem
      const a = pick(r, [10, 15, 20, 25, 30]), b = pick(r, [10, 15, 20, 25]), c = pick(r, [5, 10, 20]);
      const sb = pick(r, [1, -1]), sc = pick(r, [1, -1]);
      const net = ((1 + a / 100) * (1 + (sb * b) / 100) * (1 + (sc * c) / 100) - 1) * 100;
      const expr = `((1+${a}/100)*(1+${sb * b}/100)*(1+${sc * c}/100)-1)*100`;
      return num(r, D('Percentages', 'Successive change', d, `A ${item} rises by ${a}%, then ${sb > 0 ? 'rises' : 'falls'} by ${b}%, and finally ${sc > 0 ? 'rises' : 'falls'} by ${c}%. What is the net percentage change? (+ = increase, − = decrease)`, [`Multiply the three growth factors: (1 + ${a}/100) × (1 ${sb > 0 ? '+' : '−'} ${b}/100) × (1 ${sc > 0 ? '+' : '−'} ${c}/100).`, `Net factor = ${fmt(1 + net / 100, 4)} → net change = ${fmt(net)}%.`], { expr, trap: 'Adding the three percentages linearly ignores compounding on intermediate values.', alt: [M('Take 100', `100 → ${fmt(100 * (1 + a / 100))} → ${fmt(100 * (1 + a / 100) * (1 + (sb * b) / 100))} → ${fmt(100 + net)}.`, `Net change = ${fmt(net)}%.`)] }), net, [a + sb * b + sc * c, a + sb * b - sc * c], (n) => (n > 0 ? '+' : '') + pc(n), 1);
    }
    const a = pick(r, d === 1 ? [5, 10, 15, 20, 25, 30, 40] : [8, 12, 15, 18, 20, 25, 30, 35, 40]);
    const b = pick(r, d === 1 ? [5, 10, 15, 20, 25, 30] : [5, 10, 12, 15, 20, 25, 30]);
    const signB = d >= 2 ? pick(r, [1, -1]) : 1;
    const net = a + signB * b + (a * signB * b) / 100;
    return num(r, D('Percentages', 'Successive change', d, `A ${item} rises by ${a}% and then ${signB > 0 ? 'rises' : 'falls'} by ${b}%. What is the net percentage change? (+ = increase, − = decrease)`, [`Use the successive-change formula: a + b + ab/100.`, `Here a = ${a}, b = ${signB * b}: ${a} + (${signB * b}) + (${a}×${signB * b})/100 = ${fmt(net)}%.`], { expr: `(1+${a}/100)*(1+${signB * b}/100)*100-100`, trap: 'Simply adding the two percentages ignores the change on the changed value.', alt: [M('Take 100', `Start at 100. After +${a}% → ${100 + a}.`, `After ${signB > 0 ? '+' : '−'}${b}% → ${fmt((100 + a) * (1 + (signB * b) / 100))}.`, `Net change = ${fmt(net)}%.`)] }), net, [a + signB * b, a - signB * b], (n) => (n > 0 ? '+' : '') + pc(n), 1);
  } },
  { subject: S, topic: 'Percentages', sub: 'Percentage increase/decrease', gen: (r, d) => {
    const old = ri(r, 4, 40) * (d === 1 ? 50 : 20); const p = pick(r, d === 1 ? [10, 20, 25, 50] : [5, 15, 35, 40, 12.5, 60]); const up = pick(r, [1, -1]);
    const nw = old * (1 + (up * p) / 100);
    if (!Number.isInteger(nw)) return QUANT.find((g) => g.sub === 'Percentage increase/decrease')!.gen(r, d);
    return num(r, D('Percentages', 'Percentage increase/decrease', d, `A value changes from ${old} to ${nw}. What is the percentage ${up > 0 ? 'increase' : 'decrease'}?`, [`Change = ${Math.abs(nw - old)}.`, `% change = change ÷ original × 100 = ${Math.abs(nw - old)} ÷ ${old} × 100 = ${fmt(p)}%.`], { expr: `Math.abs(${nw}-${old})/${old}*100`, trap: `Dividing by the new value (${nw}) instead of the original.`, alt: [M('Ratio view', `New/old = ${nw}/${old} = ${fmt(nw / old, 4)}.`, `So the change is ${fmt(Math.abs(nw / old - 1) * 100)}%.`)] }), p, [(Math.abs(nw - old) / nw) * 100], pc, 5);
  } },
  // ---------- Profit & Loss ----------
  { subject: S, topic: 'Profit & Loss', sub: 'Profit/Loss %', gen: (r, d) => {
    const cp = ri(r, 4, 50) * 20; const p = pick(r, [5, 10, 15, 20, 25, 30, 40]) * pick(r, [1, -1]); const sp = cp * (1 + p / 100);
    return num(r, D('Profit & Loss', 'Profit/Loss %', d, `An article bought for ${rsF(cp)} is sold for ${rsF(sp)}. Find the ${p > 0 ? 'profit' : 'loss'} percentage.`, [`${p > 0 ? 'Profit' : 'Loss'} = ${rsF(Math.abs(sp - cp))}.`, `% = ${Math.abs(sp - cp)} ÷ ${cp} × 100 = ${Math.abs(p)}%.`], { expr: `Math.abs(${sp}-${cp})/${cp}*100`, tip: 'Profit and loss % are always on cost price unless stated otherwise.', trap: 'Dividing by the selling price.', alt: [M('Ratio method', `SP/CP = ${sp}/${cp} = ${fmt(sp / cp, 3)} → ${Math.abs(p)}% ${p > 0 ? 'profit' : 'loss'}.`)] }), Math.abs(p), [(Math.abs(sp - cp) / sp) * 100], pc, 5);
  } },
  { subject: S, topic: 'Profit & Loss', sub: 'Marked price & discount', gen: (r, d) => {
    const cp = ri(r, 5, 40) * 100; const mk = pick(r, [20, 25, 40, 50, 60]); const disc = pick(r, d === 1 ? [10, 20] : [10, 12, 15, 20, 25]);
    const mp = cp * (1 + mk / 100), sp = mp * (1 - disc / 100); const prof = ((sp - cp) / cp) * 100;
    if (d === 1) return num(r, D('Profit & Loss', 'Marked price & discount', d, `The marked price of a bag is ${rsF(mp)}. A discount of ${disc}% is given. Find the selling price.`, [`Discount = ${disc}% of ${mp} = ${fmt((mp * disc) / 100)}.`, `SP = ${mp} − ${fmt((mp * disc) / 100)} = ${fmt(sp)}.`], { expr: `${mp}*(100-${disc})/100`, alt: [M('Multiplier', `SP = MP × (100 − ${disc})/100 = ${mp} × ${(100 - disc) / 100} = ${fmt(sp)}.`)] }), sp, [mp - disc, mp * disc / 100], rsF, Math.max(10, Math.round(sp * 0.05)));
    return num(r, D('Profit & Loss', 'Marked price & discount', d, `A shopkeeper marks goods ${mk}% above cost price and allows a discount of ${disc}%. Find his profit percentage.`, [`Let CP = 100. MP = ${100 + mk}.`, `SP = ${100 + mk} × ${(100 - disc) / 100} = ${fmt((100 + mk) * (1 - disc / 100))}.`, `Profit % = ${fmt(prof)}%.`], { expr: `(1+${mk}/100)*(1-${disc}/100)*100-100`, trap: `Subtracting ${disc} from ${mk} directly gives ${mk - disc}% — wrong because the discount is on the marked price.`, alt: [M('Successive % formula', `Net = ${mk} − ${disc} − (${mk}×${disc})/100 = ${fmt(prof)}%.`)] }), prof, [mk - disc], pc, 2);
  } },
  { subject: S, topic: 'Profit & Loss', sub: 'Successive discounts', gen: (r, d) => {
    if (d === 3) {
      const a = pick(r, [10, 15, 20, 25, 30]), b = pick(r, [5, 10, 15, 20]), c = pick(r, [5, 10, 12, 15, 20]);
      const eq = 100 - ((100 - a) * (100 - b) * (100 - c)) / 10000;
      return num(r, D('Profit & Loss', 'Successive discounts', d, `Three successive discounts of ${a}%, ${b}% and ${c}% are equivalent to a single discount of:`, [`Remaining share = (1 − ${a}/100)(1 − ${b}/100)(1 − ${c}/100) × 100 = ${fmt(100 - eq)}%.`, `Single equivalent discount = 100 − ${fmt(100 - eq)} = ${fmt(eq)}%.`], { expr: `100-(100-${a})*(100-${b})*(100-${c})/10000`, trap: `Adding all three (${a + b + c}%) overstates the net discount.`, alt: [M('Take 100', `100 → ${100 - a} → ${fmt((100 - a) * (1 - b / 100))} → ${fmt(100 - eq)}. Total discount = ${fmt(eq)}%.`)] }), eq, [a + b + c, a + b + c - (a * b) / 100], pc, 1);
    }
    const a = pick(r, d === 1 ? [5, 10, 15, 20, 25, 30, 40] : [8, 12, 15, 18, 20, 25, 30, 35, 40]);
    const b = pick(r, d === 1 ? [5, 10, 15, 20, 25] : [4, 5, 8, 10, 12, 15, 20, 25]);
    const eq = a + b - (a * b) / 100;
    return num(r, D('Profit & Loss', 'Successive discounts', d, `Two successive discounts of ${a}% and ${b}% are equivalent to a single discount of:`, [`Single discount = a + b − ab/100.`, `= ${a} + ${b} − ${(a * b) / 100} = ${fmt(eq)}%.`], { expr: `100-(100-${a})*(100-${b})/100`, trap: `Adding them (${a + b}%) overstates the discount.`, alt: [M('Take 100', `100 → ${100 - a} → ${fmt((100 - a) * (1 - b / 100))}. Total discount = ${fmt(eq)}%.`)] }), eq, [a + b], pc, 1);
  } },
  // ---------- Simple & Compound Interest ----------
  { subject: S, topic: 'Simple & Compound Interest', sub: 'Simple interest', gen: (r, d) => {
    const P = ri(r, 2, 40) * 500, R = pick(r, [4, 5, 6, 8, 10, 12]), T = ri(r, 2, d === 3 ? 7 : 5); const si = (P * R * T) / 100;
    if (d === 3) return num(r, D('Simple & Compound Interest', 'Simple interest', d, `A sum amounts to ${rsF(P + si)} in ${T} years at ${R}% p.a. simple interest. Find the sum.`, [`A = P(1 + RT/100) = P × ${fmt(1 + (R * T) / 100)}.`, `P = ${P + si} ÷ ${fmt(1 + (R * T) / 100)} = ${P}.`], { expr: `${P + si}/(1+${R}*${T}/100)`, alt: [M('Units', `In ${T} years interest = ${R * T}% of P, so A = ${100 + R * T}% of P.`, `1% = ${fmt((P + si) / (100 + R * T))} → P = ${P}.`)] }), P, [P + si - si / 2, si], rsF, Math.max(100, Math.round(P * 0.08)));
    return num(r, D('Simple & Compound Interest', 'Simple interest', d, `Find the simple interest on ${rsF(P)} at ${R}% per annum for ${T} years.`, [`SI = P × R × T / 100 = ${P} × ${R} × ${T} / 100 = ${fmt(si)}.`], { expr: `${P}*${R}*${T}/100`, alt: [M('Per-year method', `1 year interest = ${R}% of ${P} = ${fmt((P * R) / 100)}.`, `× ${T} years = ${fmt(si)}.`)] }), si, [P + si, (P * R) / 100], rsF, Math.max(10, Math.round(si * 0.1)));
  } },
  { subject: S, topic: 'Simple & Compound Interest', sub: 'Compound interest', gen: (r, d) => {
    if (d === 3 && pick(r, [0, 1]) === 1) {
      // Half-yearly compounding
      const P = pick(r, [4000, 5000, 8000, 10000, 12000, 16000, 20000, 25000]);
      const R = pick(r, [8, 10, 12, 16, 20]);
      const halfRate = R / 2;
      const n = pick(r, [2, 3]); // 1 year or 1.5 years
      const yrsLabel = n === 2 ? '1 year' : '1.5 years';
      const A = P * (1 + halfRate / 100) ** n, ci = A - P;
      return num(r, D('Simple & Compound Interest', 'Compound interest', d, `Find the compound interest on ${rsF(P)} at ${R}% per annum for ${yrsLabel}, compounded half-yearly.`, [`Half-yearly rate = ${R}/2 = ${halfRate}% per half-year; periods n = ${n}.`, `A = ${P} × (1 + ${halfRate}/100)^${n} = ${fmt(A)} → CI = A − P = ${fmt(ci)}.`], { expr: `${P}*Math.pow(1+${halfRate}/100,${n})-${P}`, trap: 'Using the annual rate without halving it or forgetting to double the number of periods.' }), ci, [(P * R * (n / 2)) / 100, A], rsF, Math.max(15, Math.round(ci * 0.07)));
    }
    const P = pick(r, [1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 16000, 20000, 25000]);
    const R = pick(r, d === 1 ? [5, 10, 12, 15, 20] : [4, 5, 8, 10, 12, 15, 20, 25]);
    const T = d === 1 ? 2 : pick(r, [2, 3]);
    const A = P * (1 + R / 100) ** T, ci = A - P;
    return num(r, D('Simple & Compound Interest', 'Compound interest', d, `Find the compound interest on ${rsF(P)} at ${R}% per annum for ${T} years, compounded annually.`, [`A = P(1 + R/100)^T = ${P} × (${1 + R / 100})^${T} = ${fmt(A)}.`, `CI = A − P = ${fmt(ci)}.`], { expr: `${P}*Math.pow(1+${R}/100,${T})-${P}`, trap: 'Giving the amount instead of the interest, or using simple interest.', alt: [M('Year-by-year', ...Array.from({ length: T }, (_, i) => `Year ${i + 1}: interest = ${R}% of ${fmt(P * (1 + R / 100) ** i)} = ${fmt(P * (1 + R / 100) ** i * R / 100)}.`), `Total CI = ${fmt(ci)}.`), M('Effective rate', `Effective % for ${T} years = ${fmt(((1 + R / 100) ** T - 1) * 100)}% of P = ${fmt(ci)}.`)] }), ci, [(P * R * T) / 100, A], rsF, Math.max(10, Math.round(ci * 0.07)));
  } },
  { subject: S, topic: 'Simple & Compound Interest', sub: 'CI − SI difference', gen: (r, d) => {
    const R = pick(r, [4, 5, 8, 10, 12, 15, 20]); const P = pick(r, [2500, 5000, 10000, 12500, 20000, 40000]); const diff = (P * R * R) / 10000;
    return num(r, D('Simple & Compound Interest', 'CI − SI difference', d, `What is the difference between compound and simple interest on ${rsF(P)} for 2 years at ${R}% p.a.?`, [`For 2 years, CI − SI = P(R/100)².`, `= ${P} × (${R}/100)² = ${fmt(diff)}.`], { expr: `${P}*Math.pow(1+${R}/100,2)-${P}-${P}*${R}*2/100`, tip: 'Memorise: 2-year difference = P(R/100)²; 3-year difference = P(R/100)²(3 + R/100).', alt: [M('Interest-on-interest', `The only extra in CI is interest on year-1 interest: ${R}% of ${fmt((P * R) / 100)} = ${fmt(diff)}.`)] }), diff, [(P * R) / 100, diff * 2], rsF, Math.max(1, Math.round(diff * 0.2)));
  } },
  // ---------- Ratio, Averages, Ages ----------
  { subject: S, topic: 'Ratio & Proportion', sub: 'Dividing in a ratio', gen: (r, d) => {
    const a = ri(r, 1, 7), b = ri(r, 1, 7), c = d >= 2 ? ri(r, 1, 6) : 0; const parts = a + b + c; const unit = ri(r, 5, 60) * 10; const tot = parts * unit;
    const who = pick(r, c ? [0, 1, 2] : [0, 1]); const share = [a, b, c][who] * unit; const names = ['A', 'B', 'C'];
    return num(r, D('Ratio & Proportion', 'Dividing in a ratio', d, `${rsF(tot)} is divided among ${c ? 'A, B and C in the ratio ' + a + ' : ' + b + ' : ' + c : 'A and B in the ratio ' + a + ' : ' + b}. What is ${names[who]}'s share?`, [`Total parts = ${parts}. One part = ${tot} ÷ ${parts} = ${unit}.`, `${names[who]} gets ${[a, b, c][who]} parts = ${share}.`], { expr: `${tot}*${[a, b, c][who]}/${parts}`, alt: [M('Fraction method', `${names[who]}'s share = ${[a, b, c][who]}/${parts} of ${tot} = ${share}.`)] }), share, [tot - share, unit], rsF, unit);
  } },
  { subject: S, topic: 'Averages', sub: 'Average & new member', gen: (r, d) => {
    const n = ri(r, 5, 30), avg = ri(r, 20, 60), newAvg = avg + pick(r, [1, 2, 3, -1, -2]); const nw = newAvg * (n + 1) - avg * n;
    return num(r, D('Averages', 'Average & new member', d, `The average age of ${n} students is ${avg} years. When the teacher's age is included, the average becomes ${newAvg} years. Find the teacher's age.`, [`Old total = ${n} × ${avg} = ${n * avg}.`, `New total = ${n + 1} × ${newAvg} = ${(n + 1) * newAvg}.`, `Teacher = ${nw} years.`], { expr: `${newAvg}*(${n}+1)-${avg}*${n}`, alt: [M('Deviation shortcut', `Teacher = new average + (change × old count) = ${newAvg} + (${newAvg - avg} × ${n}) = ${nw}.`)] }), nw, [newAvg + (newAvg - avg) * (n + 1), avg + n], (x) => `${fmt(x)} years`, 2);
  } },
  { subject: S, topic: 'Averages', sub: 'Average of consecutive numbers', gen: (r, d) => {
    const n = ri(r, 5, d === 1 ? 9 : 25), start = ri(r, 1, 80), step = d === 1 ? 1 : pick(r, [1, 2]); const last = start + (n - 1) * step; const avg = (start + last) / 2;
    return num(r, D('Averages', 'Average of consecutive numbers', d, `Find the average of ${n} consecutive ${step === 2 ? (start % 2 ? 'odd' : 'even') + ' ' : ''}numbers starting from ${start}.`, [`For an evenly spaced list, average = (first + last)/2.`, `Last = ${start} + ${n - 1}×${step} = ${last}.`, `Average = (${start} + ${last})/2 = ${fmt(avg)}.`], { expr: `(${start}+${last})/2`, alt: [M('Middle term', `The average of an evenly spaced list is its middle value: ${fmt(avg)}.`)] }), avg, [last / 2, start + n], (x) => fmt(x), 1);
  } },
  { subject: S, topic: 'Ages', sub: 'Ratio of ages', gen: (r, d) => {
    const k = ri(r, 2, 9), a = ri(r, 2, 7), b = a + ri(r, 1, 4), n = ri(r, 2, 10); const A = a * k, B = b * k; const g = gcd(A + n, B + n);
    return num(r, D('Ages', 'Ratio of ages', d, `The ages of P and Q are in the ratio ${a} : ${b}. After ${n} years, the ratio becomes ${(A + n) / g} : ${(B + n) / g}. What is Q's present age?`, [`Let ages be ${a}x and ${b}x.`, `(${a}x + ${n})/(${b}x + ${n}) = ${(A + n) / g}/${(B + n) / g} → x = ${k}.`, `Q = ${b} × ${k} = ${B} years.`], { expr: `${b}*${k}`, alt: [M('Check options', `Try each option for Q: it must be a multiple of ${b}, and P = Q × ${a}/${b}. Only ${B} gives the second ratio after adding ${n}.`)] }), B, [A, B + n], (x) => `${fmt(x)} years`, b);
  } },
  // ---------- Time & Work, Pipes ----------
  { subject: S, topic: 'Time & Work', sub: 'Working together', gen: (r, d) => {
    const pairs: [number, number][] = [
      [6, 12], [8, 24], [9, 18], [10, 15], [10, 40], [12, 18], [12, 24], [12, 36],
      [14, 21], [15, 20], [15, 30], [16, 48], [18, 27], [18, 36], [20, 30], [20, 60],
      [24, 36], [24, 40], [25, 50], [28, 42], [30, 45], [30, 60], [36, 45], [40, 60],
    ];
    const [a, b] = pick(r, pairs);
    if (d === 3) {
      if (pick(r, [0, 1]) === 0) {
        const c = pick(r, [15, 20, 24, 30, 40, 45, 60]);
        const t = 1 / (1 / a + 1 / b + 1 / c);
        return num(r, D('Time & Work', 'Working together', d, `A, B and C can finish a job alone in ${a}, ${b} and ${c} days. In how many days will they finish it working together?`, [`Rates: 1/${a} + 1/${b} + 1/${c} = ${fmt(1 / a + 1 / b + 1 / c, 4)} per day.`, `Time = 1 ÷ rate = ${fmt(t)} days.`], { expr: `1/(1/${a}+1/${b}+1/${c})`, alt: [M('LCM units', `Total work = LCM(${a}, ${b}, ${c}) = ${lcm(lcm(a, b), c)} units.`, `Per day: ${lcm(lcm(a, b), c) / a} + ${lcm(lcm(a, b), c) / b} + ${lcm(lcm(a, b), c) / c} = ${lcm(lcm(a, b), c) / a + lcm(lcm(a, b), c) / b + lcm(lcm(a, b), c) / c} units.`, `Days = ${fmt(t)}.`)] }), t, [(a + b + c) / 3], (x) => `${fmt(x)} days`, 1);
      }
      // A & B work together for k days, then A leaves — how many more days for B to finish?
      const k = ri(r, 2, Math.max(2, Math.floor((a * b) / (a + b)) - 1));
      const rem = 1 - k * (1 / a + 1 / b);
      const bDays = rem * b;
      if (bDays > 0.5) {
        return num(r, D('Time & Work', 'Working together', d, `A can finish a task in ${a} days and B in ${b} days. Both work together for ${k} days, after which A leaves. In how many more days will B finish the remaining work?`, [`Work done in ${k} days = ${k} × (1/${a} + 1/${b}) = ${fmt(k * (1 / a + 1 / b), 4)}.`, `Remaining work = ${fmt(rem, 4)}. B finishes it in ${fmt(rem, 4)} × ${b} = ${fmt(bDays)} days.`], { expr: `(1-${k}*(1/${a}+1/${b}))*${b}`, trap: 'Adding k to the remaining days when the question asks for "how many MORE days".' }), bDays, [bDays + k, rem * a], (x) => `${fmt(x)} days`, 1);
      }
    }
    const t = (a * b) / (a + b);
    return num(r, D('Time & Work', 'Working together', d, `A can do a piece of work in ${a} days and B in ${b} days. How long will they take working together?`, [`Together per day: 1/${a} + 1/${b} = ${a + b}/${a * b}.`, `Days = ${a * b}/${a + b} = ${fmt(t)}.`], { expr: `${a}*${b}/(${a}+${b})`, tip: 'Two workers: T = ab/(a+b).', trap: 'Averaging the days.', alt: [M('LCM units', `Work = LCM(${a}, ${b}) = ${lcm(a, b)} units. A does ${lcm(a, b) / a}/day, B does ${lcm(a, b) / b}/day.`, `Together ${lcm(a, b) / a + lcm(a, b) / b}/day → ${fmt(t)} days.`), M('Product over sum', `${a}×${b}/(${a}+${b}) = ${fmt(t)}.`)] }), t, [(a + b) / 2, a + b], (x) => `${fmt(x)} days`, 1);
  } },
  { subject: S, topic: 'Time & Work', sub: 'Pipes & cisterns', gen: (r, d) => {
    const pairs: [number, number][] = [
      [4, 6], [6, 9], [6, 10], [6, 12], [8, 12], [8, 16], [8, 24], [9, 12], [10, 15], [10, 20],
      [10, 25], [12, 15], [12, 18], [12, 20], [12, 24], [14, 21], [15, 20], [15, 25], [15, 30],
      [16, 24], [18, 27], [18, 36], [20, 25], [20, 30], [20, 40], [24, 36], [24, 40], [30, 45],
    ];
    if (d === 3) {
      // Two inlet pipes + one outlet pipe
      const a = pick(r, [8, 10, 12, 15, 18, 20, 24]);
      const b = pick(r, [12, 15, 18, 20, 24, 30, 36]);
      const c = pick(r, [20, 24, 30, 40, 45, 60]);
      const rate = 1 / a + 1 / b - 1 / c;
      if (rate > 0.01) {
        const net3 = 1 / rate;
        return num(r, D('Time & Work', 'Pipes & cisterns', d, `Inlet pipes A and B can fill a tank in ${a} hours and ${b} hours respectively, while outlet pipe C can empty the full tank in ${c} hours. If all three pipes are opened together, how long will it take to fill the empty tank?`, [`Net rate = 1/${a} + 1/${b} − 1/${c} = ${fmt(rate, 4)} tank/hour.`, `Time = 1 ÷ net rate = ${fmt(net3)} hours.`], { expr: `1/(1/${a}+1/${b}-1/${c})`, trap: 'Adding the outlet pipe rate instead of subtracting it.' }), net3, [1 / (1 / a + 1 / b + 1 / c), (a * b) / (a + b)], (x) => `${fmt(x)} hours`, 1);
      }
    }
    const [a, b] = pick(r, pairs); const net = (a * b) / (b - a);
    return num(r, D('Time & Work', 'Pipes & cisterns', d, `Pipe A fills a tank in ${a} hours; pipe B empties it in ${b} hours. If both are opened together, how long to fill the empty tank?`, [`Net rate = 1/${a} − 1/${b} = ${b - a}/${a * b}.`, `Time = ${a * b}/${b - a} = ${fmt(net)} hours.`], { expr: `1/(1/${a}-1/${b})`, alt: [M('LCM units', `Tank = ${lcm(a, b)} units. A adds ${lcm(a, b) / a}/h, B removes ${lcm(a, b) / b}/h.`, `Net ${lcm(a, b) / a - lcm(a, b) / b}/h → ${fmt(net)} hours.`)] }), net, [(a * b) / (a + b), b - a], (x) => `${fmt(x)} hours`, 2);
  } },
  // ---------- Speed, Distance, Boats ----------
  { subject: S, topic: 'Speed, Time & Distance', sub: 'Average speed', gen: (r, d) => {
    if (d === 3) {
      // Three equal stretches or unequal distance/speed legs
      const v1 = pick(r, [20, 30, 40, 45, 50, 60]), v2 = pick(r, [30, 40, 50, 60, 75, 80, 90]);
      const d1 = pick(r, [60, 90, 120, 150, 180, 240]), d2 = pick(r, [60, 80, 100, 120, 150, 180]);
      const totalD = d1 + d2;
      const totalT = d1 / v1 + d2 / v2;
      const av = totalD / totalT;
      return num(r, D('Speed, Time & Distance', 'Average speed', d, `A vehicle covers ${d1} km at ${v1} km/h and the next ${d2} km at ${v2} km/h. What is its average speed for the entire journey?`, [`Total distance = ${d1} + ${d2} = ${totalD} km.`, `Total time = ${d1}/${v1} + ${d2}/${v2} = ${fmt(totalT, 3)} hours → average speed = ${totalD} ÷ ${fmt(totalT, 3)} = ${fmt(av)} km/h.`], { expr: `(${d1}+${d2})/(${d1}/${v1}+${d2}/${v2})`, trap: 'Using 2xy/(x+y) only works when the two distances are equal.' }), av, [(v1 + v2) / 2, (2 * v1 * v2) / (v1 + v2)], (v) => `${fmt(v)} km/h`, 2);
    }
    const pairs: [number, number][] = [
      [20, 30], [24, 40], [25, 50], [30, 45], [30, 60], [30, 70], [36, 54], [36, 72],
      [40, 50], [40, 60], [40, 80], [42, 56], [45, 30], [45, 60], [45, 90], [48, 72],
      [50, 75], [50, 100], [54, 72], [60, 80], [60, 90], [60, 120], [70, 105], [80, 120],
    ];
    const [x, y] = pick(r, pairs); const av = (2 * x * y) / (x + y);
    return num(r, D('Speed, Time & Distance', 'Average speed', d, `A car goes from P to Q at ${x} km/h and returns at ${y} km/h. What is the average speed for the whole journey?`, [`Equal distances: average speed = 2xy/(x + y).`, `= 2 × ${x} × ${y}/${x + y} = ${fmt(av)} km/h.`], { expr: `2*${x}*${y}/(${x}+${y})`, trap: `The simple mean (${(x + y) / 2}) is wrong because more time is spent at the slower speed.`, alt: [M('Assume distance', `Let one way = ${lcm(x, y)} km. Time = ${lcm(x, y) / x} + ${lcm(x, y) / y} = ${lcm(x, y) / x + lcm(x, y) / y} h.`, `Average = ${2 * lcm(x, y)}/${lcm(x, y) / x + lcm(x, y) / y} = ${fmt(av)} km/h.`)] }), av, [(x + y) / 2], (v) => `${fmt(v)} km/h`, 2);
  } },
  { subject: S, topic: 'Speed, Time & Distance', sub: 'Trains', gen: (r, d) => {
    const v = pick(r, [36, 54, 72, 90, 108]), L = ri(r, 10, 40) * 10, P = d === 1 ? 0 : ri(r, 10, 50) * 10; const ms = (v * 5) / 18; const t = (L + P) / ms;
    if (!Number.isInteger(t * 2)) return QUANT.find((g) => g.sub === 'Trains')!.gen(r, d);
    return num(r, D('Speed, Time & Distance', 'Trains', d, P ? `A ${L} m long train running at ${v} km/h crosses a ${P} m long platform. How long does it take?` : `A ${L} m long train running at ${v} km/h crosses a pole. How long does it take?`, [`Speed = ${v} × 5/18 = ${ms} m/s.`, `Distance = ${P ? `${L} + ${P} = ` : ''}${L + P} m.`, `Time = ${L + P}/${ms} = ${fmt(t)} s.`], { expr: `(${L}+${P})/(${v}*5/18)`, trap: P ? 'Forgetting to add the platform length.' : 'Not converting km/h to m/s.', alt: [M('Unit trick', `km/h → m/s: multiply by 5/18 (e.g. 72 km/h = 20 m/s, 54 = 15, 36 = 10).`)] }), t, [L / ms, (L + P) / v], (x) => `${fmt(x)} s`, 2);
  } },
  { subject: S, topic: 'Speed, Time & Distance', sub: 'Boats & streams', gen: (r, d) => {
    const b = ri(r, 8, 20), s = ri(r, 1, 6); const dist = (b + s) * (b - s) * (d === 1 ? 1 : 2); const t = dist / (b + s) + dist / (b - s);
    if (d === 1) return num(r, D('Speed, Time & Distance', 'Boats & streams', d, `A boat goes ${b + s} km/h downstream and ${b - s} km/h upstream. Find the speed of the stream.`, [`Stream = (down − up)/2 = (${b + s} − ${b - s})/2 = ${s} km/h.`], { expr: `((${b + s})-(${b - s}))/2`, alt: [M('Boat first', `Boat = (down + up)/2 = ${b}. Stream = down − boat = ${s}.`)] }), s, [b, b + s - (b - s)], (x) => `${fmt(x)} km/h`, 1);
    return num(r, D('Speed, Time & Distance', 'Boats & streams', d, `A boat with speed ${b} km/h in still water goes ${dist} km downstream and comes back. The stream flows at ${s} km/h. Find the total time taken.`, [`Down speed = ${b + s}, up speed = ${b - s}.`, `Time = ${dist}/${b + s} + ${dist}/${b - s} = ${dist / (b + s)} + ${dist / (b - s)} = ${fmt(t)} h.`], { expr: `${dist}/(${b}+${s})+${dist}/(${b}-${s})`, alt: [M('Formula', `T = 2·D·b/(b² − s²) = 2×${dist}×${b}/(${b * b} − ${s * s}) = ${fmt(t)} h.`)] }), t, [(2 * dist) / b], (x) => `${fmt(x)} hours`, 2);
  } },
  // ---------- Mixtures, Partnership ----------
  { subject: S, topic: 'Mixtures & Alligation', sub: 'Alligation', gen: (r, d) => {
    const c1 = ri(r, 3, 10) * 10, c2 = c1 + ri(r, 2, 8) * 10; const x = ri(r, 1, 5), y = ri(r, 1, 5); const mean = (c1 * x + c2 * y) / (x + y);
    if (!Number.isInteger(mean * 2)) return QUANT.find((g) => g.sub === 'Alligation')!.gen(r, d);
    const g = gcd(x, y);
    return mcq(r, D('Mixtures & Alligation', 'Alligation', d, `In what ratio must rice at ₹${c1}/kg be mixed with rice at ₹${c2}/kg so that the mixture costs ₹${fmt(mean)}/kg?`, [`Alligation: (dearer − mean) : (mean − cheaper).`, `(${c2} − ${fmt(mean)}) : (${fmt(mean)} − ${c1}) = ${fmt(c2 - mean)} : ${fmt(mean - c1)} = ${x / g} : ${y / g}.`], { alt: [M('Weighted average', `Let x kg of cheaper and y kg of dearer: (${c1}x + ${c2}y)/(x + y) = ${fmt(mean)} → x : y = ${x / g} : ${y / g}.`)], tip: 'Draw the alligation cross: cheaper and dearer on top, mean in the middle, differences diagonally.' }), `${x / g} : ${y / g}`, [`${y / g} : ${x / g}`, `${x / g + 1} : ${y / g}`, `${x / g} : ${y / g + 1}`, `${c1} : ${c2}`]);
  } },
  { subject: S, topic: 'Partnership', sub: 'Capital × time', gen: (r, d) => {
    const A = ri(r, 2, 9) * 1000, B = ri(r, 2, 9) * 1000, ta = 12, tb = d === 1 ? 12 : ri(r, 4, 10); const pa = A * ta, pb = B * tb; const unit = ri(r, 1, 5) * 100; const g = gcd(pa, pb);
    const profit = ((pa + pb) / g) * unit; const share = (pb / g) * unit;
    return num(r, D('Partnership', 'Capital × time', d, `A invests ₹${A} for 12 months and B invests ₹${B} for ${tb} months. Out of a profit of ${rsF(profit)}, what is B's share?`, [`Ratio = ${A}×12 : ${B}×${tb} = ${pa / g} : ${pb / g}.`, `B's share = ${pb / g}/${(pa + pb) / g} × ${profit} = ${share}.`], { expr: `${profit}*${B}*${tb}/(${A}*12+${B}*${tb})`, trap: 'Ignoring time and using capital only.', alt: [M('Units', `Each ratio part = ${profit}/${(pa + pb) / g} = ${unit}; B has ${pb / g} parts = ${share}.`)] }), share, [(profit * B) / (A + B), profit - share], rsF, unit);
  } },
  // ---------- Number system ----------
  { subject: S, topic: 'Number System', sub: 'Unit digit', gen: (r, d) => {
    const b = ri(r, 2, 99), e = ri(r, d === 1 ? 2 : 20, d === 1 ? 9 : 999); const last = b % 10; const cyc = [last]; let x = last; for (let i = 0; i < 4; i++) { x = (x * last) % 10; if (cyc.includes(x)) break; cyc.push(x); }
    let u = 1; for (let i = 0; i < ((e - 1) % 4) + 1 + 4; i++) u = (u * last) % 10; let ans = 1; { let bb = last, ee = e; while (ee) { if (ee & 1) ans = (ans * bb) % 10; bb = (bb * bb) % 10; ee >>= 1; } }
    void u;
    return mcq(r, D('Number System', 'Unit digit', d, `What is the unit digit of ${b}^${e}?`, [`Only the unit digit ${last} matters. Powers of ${last} repeat: ${cyc.join(', ')} (cycle of ${cyc.length}).`, `${e} ÷ ${cyc.length} leaves remainder ${e % cyc.length || cyc.length} → unit digit ${ans}.`], { expr: `${ans}`, tip: 'Cyclicity: 2,3,7,8 repeat every 4; 4,9 every 2; 0,1,5,6 never change.' }), String(ans), shuffle(r, ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].filter((v) => v !== String(ans))));
  } },
  { subject: S, topic: 'Number System', sub: 'HCF & LCM', gen: (r, d) => {
    const h = ri(r, 2, 15), a = h * ri(r, 2, 9), b = h * ri(r, 2, 9); const H = gcd(a, b), L = lcm(a, b); const which = d === 1 ? 'HCF' : pick(r, ['HCF', 'LCM']);
    if (d === 3) { return num(r, D('Number System', 'HCF & LCM', d, `The HCF of two numbers is ${H} and their LCM is ${L}. If one number is ${a}, find the other.`, [`HCF × LCM = product of the numbers.`, `Other = ${H} × ${L} ÷ ${a} = ${b}.`], { expr: `${H}*${L}/${a}`, alt: [M('Prime factors', `${L} = LCM; the other number must contain ${H} and the factors of ${L} missing from ${a}.`)] }), b, [L / a, H * a], String, H); }
    const ans = which === 'HCF' ? H : L;
    return num(r, D('Number System', 'HCF & LCM', d, `Find the ${which} of ${a} and ${b}.`, [which === 'HCF' ? `Euclid: keep dividing. gcd(${a}, ${b}) = ${H}.` : `LCM = a × b ÷ HCF = ${a} × ${b} ÷ ${H} = ${L}.`], { expr: which === 'HCF' ? `(function g(x,y){return y?g(y,x%y):x})(${a},${b})` : `${a}*${b}/(function g(x,y){return y?g(y,x%y):x})(${a},${b})`, alt: [M('Prime factorisation', `Write both as prime powers; HCF takes the lowest powers, LCM the highest.`)] }), ans, [which === 'HCF' ? L : H, a * b], String, which === 'HCF' ? 1 : H);
  } },
  { subject: S, topic: 'Number System', sub: 'Remainders', gen: (r, d) => {
    const dv = ri(r, 3, 13), q = ri(r, 10, 999), rm = ri(r, 0, dv - 1); const n = dv * q + rm; const k = d === 1 ? 0 : ri(r, 2, 5);
    if (k) { const big = n * k; return num(r, D('Number System', 'Remainders', d, `A number leaves remainder ${rm} when divided by ${dv}. What is the remainder when ${k} times the number is divided by ${dv}?`, [`Remainder of k·N = remainder of k × (remainder of N).`, `${k} × ${rm} = ${k * rm}; ${k * rm} mod ${dv} = ${(k * rm) % dv}.`], { expr: `${big}%${dv}`, alt: [M('Example number', `Take N = ${n}. ${k}N = ${big}; ${big} ÷ ${dv} leaves ${big % dv}.`)] }), (k * rm) % dv, [k * rm, rm], String, 1); }
    return num(r, D('Number System', 'Remainders', d, `What is the remainder when ${n} is divided by ${dv}?`, [`${dv} × ${q} = ${dv * q}. ${n} − ${dv * q} = ${rm}.`], { expr: `${n}%${dv}` }), rm, [q % 10, dv - rm], String, 1);
  } },
  // ---------- Simplification ----------
  { subject: S, topic: 'Simplification', sub: 'BODMAS', gen: (r, d) => {
    const a = ri(r, 2, 12), b = ri(r, 2, 12), c = ri(r, 2, 9), m = c * ri(r, 2, 20), e = ri(r, 10, 99);
    const ans = d === 1 ? a * b + e : d === 2 ? a * b + m / c - e : (a + b) ** 2 - (m / c) * a + e;
    const qq = d === 1 ? `${a} × ${b} + ${e}` : d === 2 ? `${a} × ${b} + ${m} ÷ ${c} − ${e}` : `(${a} + ${b})² − ${m} ÷ ${c} × ${a} + ${e}`;
    return num(r, D('Simplification', 'BODMAS', d, `Simplify: ${qq} = ?`, [`Order: Brackets → Orders (powers) → Division/Multiplication (left to right) → Addition/Subtraction.`, `= ${fmt(ans)}.`], { expr: qq.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\)²/g, ')**2'), trap: 'Doing addition before multiplication/division.' }), ans, [d === 1 ? a * (b + e) : ans + 2 * e], String);
  } },
  { subject: S, topic: 'Simplification', sub: 'Squares, cubes & roots', gen: (r, d) => {
    const n = ri(r, d === 1 ? 11 : 21, d === 1 ? 25 : d === 2 ? 60 : 99); const kind = pick(r, d === 1 ? ['sq', 'sqrt'] : ['sq', 'sqrt', 'cbrt']);
    if (kind === 'sq') return num(r, D('Simplification', 'Squares, cubes & roots', d, `${n}² = ?`, [`${n}² = ${n * n}.`], { expr: `${n}**2`, alt: [M('Base method', `(${Math.round(n / 10) * 10} ${n >= Math.round(n / 10) * 10 ? '+' : '−'} ${Math.abs(n - Math.round(n / 10) * 10)})² = ${Math.round(n / 10) * 10 ** 1 * Math.round(n / 10) * 10} ${n >= Math.round(n / 10) * 10 ? '+' : '−'} ${2 * Math.round(n / 10) * 10 * Math.abs(n - Math.round(n / 10) * 10)} + ${(n - Math.round(n / 10) * 10) ** 2} = ${n * n}.`)] }), n * n, [n * n + 10, n * n - 10, (n + 1) ** 2], String, 1);
    if (kind === 'sqrt') return num(r, D('Simplification', 'Squares, cubes & roots', d, `√${n * n} = ?`, [`${n} × ${n} = ${n * n}, so √${n * n} = ${n}.`], { expr: `Math.sqrt(${n * n})`, alt: [M('Unit digit + range', `Unit digit of ${n * n} is ${(n * n) % 10} → root ends in ${n % 10} or ${(10 - (n % 10)) % 10}. Bracket by tens: ${Math.floor(n / 10) * 10}² < ${n * n} < ${(Math.floor(n / 10) + 1) * 10}² → ${n}.`)] }), n, [n + 2, n - 2, n + 10], String, 1);
    const c = ri(r, 11, 40); return num(r, D('Simplification', 'Squares, cubes & roots', d, `∛${c ** 3} = ?`, [`${c}³ = ${c ** 3}.`], { expr: `Math.round(Math.cbrt(${c ** 3}))`, alt: [M('Cube root trick', `Last digit of ${c ** 3} is ${(c ** 3) % 10} → root ends in ${c % 10}. Drop last 3 digits: ${Math.floor(c ** 3 / 1000)} lies between ${Math.floor(c / 10)}³ and ${Math.floor(c / 10) + 1}³ → tens digit ${Math.floor(c / 10)}.`)] }), c, [c + 1, c - 1, c + 10], String, 1);
  } },
  { subject: S, topic: 'Simplification', sub: 'Fractions & decimals', gen: (r, d) => {
    const a = ri(r, 1, 5), b = ri(r, a + 1, 9), c = ri(r, 1, 5), e = ri(r, c + 1, 9); const N = a * e + c * b, Dn = b * e;
    return mcq(r, D('Simplification', 'Fractions & decimals', d, `${a}/${b} + ${c}/${e} = ?`, [`Common denominator ${Dn}: ${a * e}/${Dn} + ${c * b}/${Dn} = ${N}/${Dn} = ${frac(N, Dn)}.`], { alt: [M('Cross multiplication', `(a·d + b·c)/(b·d) = (${a}×${e} + ${b}×${c})/(${b}×${e}) = ${frac(N, Dn)}.`)], trap: 'Adding numerators and denominators separately.' }), frac(N, Dn), [frac(a + c, b + e), frac(N + 1, Dn), frac(N, Dn + 1), frac(a * c, b * e)]);
  } },
  // ---------- Mensuration ----------
  { subject: S, topic: 'Mensuration', sub: 'Area & perimeter (2D)', gen: (r, d) => {
    const kind = pick(r, d === 1 ? ['rect', 'sq'] : ['rect', 'circle', 'tri']);
    if (kind === 'circle') { const rad = 7 * ri(r, 1, 6); return num(r, D('Mensuration', 'Area & perimeter (2D)', d, `Find the area of a circle of radius ${rad} cm. (Use π = 22/7)`, [`Area = πr² = 22/7 × ${rad}² = ${(22 / 7) * rad * rad} cm².`], { expr: `22/7*${rad}*${rad}`, trap: 'Using 2πr (circumference) instead of πr².' }), (22 / 7) * rad * rad, [2 * (22 / 7) * rad, (22 / 7) * rad], (x) => `${fmt(x)} cm²`); }
    if (kind === 'tri') { const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25]]); return num(r, D('Mensuration', 'Area & perimeter (2D)', d, `A right triangle has legs ${a} cm and ${b} cm. Find its area.`, [`Area = ½ × base × height = ½ × ${a} × ${b} = ${(a * b) / 2} cm².`], { expr: `${a}*${b}/2`, alt: [M('Heron check', `Hypotenuse = ${c}; s = ${(a + b + c) / 2}; √(s(s−a)(s−b)(s−c)) = ${(a * b) / 2}.`)] }), (a * b) / 2, [a * b, a + b + c], (x) => `${fmt(x)} cm²`); }
    const l = ri(r, 4, 30), w = kind === 'sq' ? l : ri(r, 3, 20); const per = pick(r, [true, false]);
    return num(r, D('Mensuration', 'Area & perimeter (2D)', d, `Find the ${per ? 'perimeter' : 'area'} of a ${kind === 'sq' ? `square of side ${l} m` : `rectangle ${l} m × ${w} m`}.`, [per ? `Perimeter = 2(l + b) = ${2 * (l + w)} m.` : `Area = l × b = ${l * w} m².`], { expr: per ? `2*(${l}+${w})` : `${l}*${w}` }), per ? 2 * (l + w) : l * w, [per ? l * w : 2 * (l + w), l + w], (x) => `${x} ${per ? 'm' : 'm²'}`);
  } },
  { subject: S, topic: 'Mensuration', sub: 'Volume & surface area (3D)', gen: (r, d) => {
    const kind = pick(r, ['cyl', 'cone', 'sphere', 'cube', 'cuboid']); const rad = 7 * ri(r, 1, 3), h = ri(r, 2, 15);
    if (kind === 'cube') { const a = ri(r, 2, 15); return num(r, D('Mensuration', 'Volume & surface area (3D)', d, `Find the total surface area of a cube with edge ${a} cm.`, [`TSA = 6a² = 6 × ${a * a} = ${6 * a * a} cm².`], { expr: `6*${a}*${a}` }), 6 * a * a, [a ** 3, 4 * a * a], (x) => `${x} cm²`); }
    if (kind === 'cuboid') { const l = ri(r, 2, 12), b = ri(r, 2, 12); return num(r, D('Mensuration', 'Volume & surface area (3D)', d, `Find the volume of a cuboid ${l} cm × ${b} cm × ${h} cm.`, [`V = l × b × h = ${l * b * h} cm³.`], { expr: `${l}*${b}*${h}` }), l * b * h, [2 * (l * b + b * h + h * l)], (x) => `${x} cm³`); }
    const v = kind === 'cyl' ? (22 / 7) * rad * rad * h : kind === 'cone' ? (1 / 3) * (22 / 7) * rad * rad * h : (4 / 3) * (22 / 7) * rad ** 3;
    const f = kind === 'cyl' ? 'πr²h' : kind === 'cone' ? '⅓πr²h' : '⁴⁄₃πr³';
    return num(r, D('Mensuration', 'Volume & surface area (3D)', d, `Find the volume of a ${kind === 'cyl' ? 'cylinder' : kind === 'cone' ? 'cone' : 'sphere'} with radius ${rad} cm${kind !== 'sphere' ? ` and height ${h} cm` : ''}. (π = 22/7)`, [`V = ${f} = ${fmt(v)} cm³.`], { expr: kind === 'cyl' ? `22/7*${rad}**2*${h}` : kind === 'cone' ? `22/7*${rad}**2*${h}/3` : `4/3*22/7*${rad}**3`, tip: 'Cone = ⅓ of the cylinder with the same base and height; hemisphere = ⅔πr³.' }), v, [v * 3, v / 2], (x) => `${fmt(x)} cm³`);
  } },
  // ---------- Probability & P&C ----------
  { subject: S, topic: 'Probability', sub: 'Dice & coins', gen: (r, d) => {
    if (d === 1 || pick(r, [0, 1])) { const s = ri(r, 2, 12); let c = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === s) c++;
      return mcq(r, D('Probability', 'Dice & coins', d, `Two fair dice are thrown. What is the probability that the sum is ${s}?`, [`Total outcomes = 36.`, `Pairs with sum ${s}: ${c}.`, `P = ${c}/36 = ${frac(c, 36)}.`], { alt: [M('Pattern', `Number of ways for sum s is 6 − |7 − s| = ${6 - Math.abs(7 - s)}.`)] }), frac(c, 36), [frac(c + 1, 36), frac(c, 12), frac(Math.max(1, c - 1), 36), frac(1, s)]); }
    const n = ri(r, 2, 4), k = ri(r, 1, n); let ways = 1; for (let i = 0; i < k; i++) ways = (ways * (n - i)) / (i + 1);
    return mcq(r, D('Probability', 'Dice & coins', d, `${n} fair coins are tossed. What is the probability of getting exactly ${k} head${k > 1 ? 's' : ''}?`, [`Total outcomes = 2^${n} = ${2 ** n}.`, `Ways = ${n}C${k} = ${ways}.`, `P = ${frac(ways, 2 ** n)}.`]), frac(ways, 2 ** n), [frac(1, 2 ** n), frac(k, n), frac(ways + 1, 2 ** n), frac(1, 2)]);
  } },
  { subject: S, topic: 'Permutation & Combination', sub: 'Selections & arrangements', gen: (r, d) => {
    const n = ri(r, 5, 10), k = ri(r, 2, 4); let C = 1; for (let i = 0; i < k; i++) C = (C * (n - i)) / (i + 1); let P = 1; for (let i = 0; i < k; i++) P *= n - i;
    const sel = pick(r, [true, false]);
    return num(r, D('Permutation & Combination', 'Selections & arrangements', d, sel ? `In how many ways can a committee of ${k} be chosen from ${n} people?` : `In how many ways can ${k} people from ${n} be seated in a row of ${k} chairs?`, [sel ? `Order does not matter: ${n}C${k} = ${C}.` : `Order matters: ${n}P${k} = ${P}.`], { expr: sel ? `${P}/${[1, 1, 2, 6, 24][k]}` : `${P}`, trap: sel ? 'Using permutation when order does not matter.' : 'Using combination when the seats are distinct.' }), sel ? C : P, [sel ? P : C, n * k], String);
  } },
  // ---------- Number series ----------
  { subject: S, topic: 'Number Series', sub: 'Missing number', gen: (r, d) => {
    const kind = pick(r, d === 1 ? ['ap', 'gp'] : ['ap2', 'mulAdd', 'sq', 'gp']); let seq: number[] = []; let rule = '';
    if (kind === 'ap') { const a = ri(r, 2, 50), k = ri(r, 3, 15); seq = Array.from({ length: 6 }, (_, i) => a + i * k); rule = `Add ${k} each time.`; }
    if (kind === 'gp') { const a = ri(r, 1, 6), k = ri(r, 2, 3); seq = Array.from({ length: 6 }, (_, i) => a * k ** i); rule = `Multiply by ${k} each time.`; }
    if (kind === 'ap2') { const a = ri(r, 5, 40), k = ri(r, 2, 6), s = ri(r, 1, 4); seq = [a]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + k + (i - 1) * s); rule = `Differences increase by ${s}: ${seq.slice(1).map((v, i) => v - seq[i]).join(', ')}.`; }
    if (kind === 'mulAdd') { const a = ri(r, 2, 9), m = ri(r, 2, 3), c = ri(r, 1, 5); seq = [a]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] * m + c); rule = `Each term = previous × ${m} + ${c}.`; }
    if (kind === 'sq') { const a = ri(r, 2, 10), c = pick(r, [1, -1, 2]); seq = Array.from({ length: 6 }, (_, i) => (a + i) ** 2 + c); rule = `Terms are n² ${c > 0 ? '+' : '−'} ${Math.abs(c)} for n = ${a}…${a + 5}.`; }
    const hole = ri(r, 2, 5); const ans = seq[hole]; const shown = seq.map((v, i) => (i === hole ? '?' : String(v))).join(', ');
    return num(r, D('Number Series', 'Missing number', d, `Find the missing number: ${shown}`, [rule, `So ? = ${ans}.`], { expr: `${ans}`, tip: 'Check differences first, then ratios, then squares/cubes, then ×n ± c patterns.' }), ans, [ans + 1, ans - 1, ans + (seq[1] - seq[0])], String, Math.max(1, Math.round(Math.abs(ans) * 0.05)));
  } },
  // ---------- Data Interpretation ----------
  { subject: S, topic: 'Data Interpretation', sub: 'Table', gen: (r, d) => {
    const years = ['2019', '2020', '2021', '2022', '2023']; const prod = ['A', 'B', 'C']; const vals = prod.map(() => years.map(() => ri(r, 12, 90) * 10));
    const table = { title: 'Units sold (in hundreds)', columns: ['Product', ...years], rows: prod.map((p, i) => [p, ...vals[i].map(String)]), chart: 'bar' as const };
    const qk = pick(r, d === 1 ? ['tot', 'avg'] : ['pct', 'ratio', 'avg']); const i = ri(r, 0, 2), j = ri(r, 1, 4);
    if (qk === 'tot') { const t = vals[i].reduce((a, b) => a + b, 0); return num(r, D('Data Interpretation', 'Table', d, `What is the total sale of product ${prod[i]} over the five years?`, [`Sum = ${vals[i].join(' + ')} = ${t}.`], { table, expr: vals[i].join('+') }), t, [t - vals[i][0], t + 100], String, 10); }
    if (qk === 'avg') { const a = vals.reduce((s, v) => s + v[j], 0) / 3; return num(r, D('Data Interpretation', 'Table', d, `What is the average sale of the three products in ${years[j]}?`, [`(${vals.map((v) => v[j]).join(' + ')}) ÷ 3 = ${fmt(a)}.`], { table, expr: `(${vals.map((v) => v[j]).join('+')})/3` }), a, [a + 10, a * 3], (x) => fmt(x), 10); }
    if (qk === 'ratio') { const x = vals[i][j], y = vals[(i + 1) % 3][j]; const g = gcd(x, y); return mcq(r, D('Data Interpretation', 'Table', d, `What is the ratio of sales of ${prod[i]} to ${prod[(i + 1) % 3]} in ${years[j]}?`, [`${x} : ${y} = ${x / g} : ${y / g}.`], { table }), `${x / g} : ${y / g}`, [`${y / g} : ${x / g}`, `${x / g + 1} : ${y / g}`, `${x / g} : ${y / g + 2}`]); }
    const a = vals[i][j - 1], b = vals[i][j]; const p = ((b - a) / a) * 100;
    return num(r, D('Data Interpretation', 'Table', d, `By what percent did the sale of ${prod[i]} change from ${years[j - 1]} to ${years[j]}? (+ increase / − decrease)`, [`Change = ${b} − ${a} = ${b - a}.`, `% = ${b - a}/${a} × 100 = ${fmt(p)}%.`], { table, expr: `(${b}-${a})/${a}*100`, trap: 'Using the later year as the base.' }), p, [((b - a) / b) * 100], (x) => (x > 0 ? '+' : '') + fmt(x) + '%', 3);
  } },
];

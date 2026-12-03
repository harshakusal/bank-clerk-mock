import { type GenDef, type Draft, ri, pick, num, mcq, gcd, frac, fmt, shuffle } from '../core';

const S = 'maths';
const D = (topic: string, sub: string, d: 1 | 2 | 3, q: string, exp: string[], extra: Partial<Draft> = {}): Draft => ({ subject: S, topic, sub, d, q, exp, ...extra });
const M = (name: string, ...steps: string[]) => ({ name, steps });
const sg = (n: number) => (n < 0 ? `− ${-n}` : `+ ${n}`);
const nz = (r: () => number, a: number, b: number) => { let v = 0; while (!v) v = ri(r, a, b); return v; };

export const MATHS: GenDef[] = [
  // ---------- Class 10 ----------
  { subject: S, topic: 'Real Numbers', sub: 'HCF/LCM by prime factorisation', gen: (r, d) => {
    const ps = [2, 3, 5, 7]; const e1 = ps.map(() => ri(r, 0, d)), e2 = ps.map(() => ri(r, 0, d)); const A = ps.reduce((s, p, i) => s * p ** e1[i], 1) * 2, B = ps.reduce((s, p, i) => s * p ** e2[i], 1) * 3;
    const H = gcd(A, B), Lm = (A / H) * B;
    return num(r, D('Real Numbers', 'HCF/LCM by prime factorisation', d, `Using HCF × LCM = product, if HCF(${A}, ${B}) = ${H}, find LCM(${A}, ${B}).`, [`LCM = ${A} × ${B} ÷ ${H} = ${Lm}.`], { expr: `${A}*${B}/${H}` }), Lm, [A * B, Lm / 2], String, H);
  } },
  { subject: S, topic: 'Polynomials', sub: 'Zeros & coefficients', gen: (r, d) => {
    const a = nz(r, -9, 9), b = nz(r, -9, 9); const k = d === 3 ? ri(r, 2, 3) : 1; const B = -k * (a + b), C = k * a * b; const ask = pick(r, ['sum', 'prod', d >= 2 ? 'sq' : 'sum']);
    const poly = `${k === 1 ? '' : k}x² ${sg(B)}x ${sg(C)}`;
    const val = ask === 'sum' ? a + b : ask === 'prod' ? a * b : a * a + b * b;
    return num(r, D('Polynomials', 'Zeros & coefficients', d, `If α and β are the zeros of p(x) = ${poly}, find ${ask === 'sum' ? 'α + β' : ask === 'prod' ? 'αβ' : 'α² + β²'}.`, [`α + β = −b/a = ${a + b}; αβ = c/a = ${a * b}.`, ask === 'sq' ? `α² + β² = (α + β)² − 2αβ = ${(a + b) ** 2} − ${2 * a * b} = ${val}.` : `Answer = ${val}.`], { expr: ask === 'sum' ? `-(${B})/${k}` : ask === 'prod' ? `${C}/${k}` : `((${B})/${k})**2-2*${C}/${k}`, alt: [M('Find the zeros', `Factorise: ${k === 1 ? '' : k}(x ${sg(-a)})(x ${sg(-b)}) → zeros ${a}, ${b}. Then compute directly.`)] }), val, [-(a + b), -(a * b), (a + b) ** 2], String, 1);
  } },
  { subject: S, topic: 'Linear Equations', sub: 'Pair of linear equations', gen: (r, d) => {
    const x = ri(r, -6, 9), y = ri(r, -6, 9); const a1 = nz(r, 1, 5), b1 = nz(r, -5, 5), a2 = nz(r, 1, 5), b2 = nz(r, -5, 5); if (a1 * b2 - a2 * b1 === 0) return MATHS.find((g) => g.sub === 'Pair of linear equations')!.gen(r, d);
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
    return num(r, D('Linear Equations', 'Pair of linear equations', d, `Solve: ${a1}x ${sg(b1)}y = ${c1} and ${a2}x ${sg(b2)}y = ${c2}. Find x + y.`, [`Elimination/Cramer: x = (${c1}·${b2} − ${b1}·${c2})/(${a1}·${b2} − ${b1}·${a2}) = ${x}.`, `y = ${y}. x + y = ${x + y}.`], { expr: `((${c1})*(${b2})-(${b1})*(${c2}))/((${a1})*(${b2})-(${b1})*(${a2}))+((${a1})*(${c2})-(${c1})*(${a2}))/((${a1})*(${b2})-(${b1})*(${a2}))`, alt: [M('Substitution', `From eq. 1, x = (${c1} − ${b1}y)/${a1}; substitute into eq. 2 and solve for y.`), M('Option check', 'Try each option pair in both equations — fastest when the options give (x, y).')] }), x + y, [x - y, x * y, y - x], String, 1);
  } },
  { subject: S, topic: 'Quadratic Equations', sub: 'Roots & discriminant', gen: (r, d) => {
    if (d === 1 || pick(r, [0, 1])) { const a = nz(r, -9, 9), b = nz(r, -9, 9); const B = -(a + b), C = a * b; const big = Math.max(a, b);
      return num(r, D('Quadratic Equations', 'Roots & discriminant', d, `Find the larger root of x² ${sg(B)}x ${sg(C)} = 0.`, [`Factorise: (x ${sg(-a)})(x ${sg(-b)}) = 0 → x = ${a} or ${b}.`, `Larger root = ${big}.`], { expr: `(-(${B})+Math.sqrt((${B})**2-4*(${C})))/2`, alt: [M('Formula', `x = [−b ± √(b² − 4ac)]/2a = [${-B} ± √${B * B - 4 * C}]/2.`), M('Sum-product', `Find two numbers with sum ${-B} and product ${C}: ${a} and ${b}.`)] }), big, [Math.min(a, b), -big, a + b], String, 1); }
    const b = ri(r, -10, 10), c = ri(r, -10, 10); const D0 = b * b - 4 * c; const ans = D0 > 0 ? 'Two distinct real roots' : D0 === 0 ? 'Two equal real roots' : 'No real roots';
    return mcq(r, D('Quadratic Equations', 'Roots & discriminant', d, `The nature of roots of x² ${sg(b)}x ${sg(c)} = 0 is:`, [`D = b² − 4ac = ${b * b} − ${4 * c} = ${D0}.`, `${D0 > 0 ? 'D > 0' : D0 === 0 ? 'D = 0' : 'D < 0'} → ${ans}.`]), ans, ['Two distinct real roots', 'Two equal real roots', 'No real roots', 'Infinitely many roots'].filter((x) => x !== ans));
  } },
  { subject: S, topic: 'Arithmetic Progressions', sub: 'nth term & sum', gen: (r, d) => {
    const a = ri(r, -10, 20), dd = nz(r, -5, 9), n = ri(r, 8, d === 1 ? 20 : 50); const an = a + (n - 1) * dd, Sn = (n * (2 * a + (n - 1) * dd)) / 2; const ask = d === 1 ? 'term' : pick(r, ['term', 'sum']);
    const seq = [a, a + dd, a + 2 * dd, a + 3 * dd].join(', ');
    return num(r, D('Arithmetic Progressions', 'nth term & sum', d, ask === 'term' ? `Find the ${n}th term of the AP: ${seq}, …` : `Find the sum of the first ${n} terms of the AP: ${seq}, …`, ask === 'term' ? [`a = ${a}, d = ${dd}.`, `aₙ = a + (n − 1)d = ${a} + ${n - 1}×${dd} = ${an}.`] : [`a = ${a}, d = ${dd}.`, `Sₙ = n/2 [2a + (n − 1)d] = ${n}/2 × [${2 * a} + ${(n - 1) * dd}] = ${Sn}.`], { expr: ask === 'term' ? `${a}+(${n}-1)*(${dd})` : `${n}/2*(2*${a}+(${n}-1)*(${dd}))`, alt: ask === 'sum' ? [M('First + last', `Last term = ${an}. Sₙ = n(a + l)/2 = ${n}(${a} + ${an})/2 = ${Sn}.`)] : [M('Count steps', `From term 1 to term ${n} there are ${n - 1} jumps of ${dd}.`)], trap: 'Using n instead of (n − 1) jumps.' }), ask === 'term' ? an : Sn, ask === 'term' ? [a + n * dd, an - dd] : [Sn + an, n * an], String, Math.abs(dd));
  } },
  { subject: S, topic: 'Coordinate Geometry', sub: 'Distance & section formula', gen: (r, d) => {
    const trips = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]; const [dx, dy, h] = pick(r, trips); const x1 = ri(r, -5, 5), y1 = ri(r, -5, 5);
    if (d >= 2 && pick(r, [0, 1])) { const m = ri(r, 1, 3), n = ri(r, 1, 3); const x2 = x1 + (m + n) * ri(r, -3, 3), y2 = y1 + (m + n) * ri(r, -3, 3); const px = (m * x2 + n * x1) / (m + n), py = (m * y2 + n * y1) / (m + n);
      return mcq(r, D('Coordinate Geometry', 'Distance & section formula', d, `Find the point dividing the join of A(${x1}, ${y1}) and B(${x2}, ${y2}) internally in the ratio ${m} : ${n}.`, [`P = ((m x₂ + n x₁)/(m + n), (m y₂ + n y₁)/(m + n)).`, `= (${fmt(px)}, ${fmt(py)}).`], { trap: 'Swapping m and n (pairing m with x₁).' }), `(${fmt(px)}, ${fmt(py)})`, [`(${fmt((n * x2 + m * x1) / (m + n))}, ${fmt((n * y2 + m * y1) / (m + n))})`, `(${fmt((x1 + x2) / 2)}, ${fmt((y1 + y2) / 2)})`, `(${fmt(px + 1)}, ${fmt(py)})`]); }
    return num(r, D('Coordinate Geometry', 'Distance & section formula', d, `Find the distance between A(${x1}, ${y1}) and B(${x1 + dx}, ${y1 - dy}).`, [`d = √[(Δx)² + (Δy)²] = √(${dx}² + ${dy}²) = ${h}.`], { expr: `Math.hypot(${dx},${dy})`, alt: [M('Triplet spotting', `(${dx}, ${dy}) is a Pythagorean pair → hypotenuse ${h}.`)] }), h, [dx + dy, h + 1], String, 1);
  } },
  { subject: S, topic: 'Trigonometry', sub: 'Standard values & identities', gen: (r, d) => {
    const T: Record<string, Record<number, string>> = { sin: { 0: '0', 30: '1/2', 45: '1/√2', 60: '√3/2', 90: '1' }, cos: { 0: '1', 30: '√3/2', 45: '1/√2', 60: '1/2', 90: '0' }, tan: { 0: '0', 30: '1/√3', 45: '1', 60: '√3' } };
    if (d === 1) { const f = pick(r, ['sin', 'cos', 'tan']); const ang = pick(r, Object.keys(T[f]).map(Number)); const ans = T[f][ang];
      return mcq(r, D('Trigonometry', 'Standard values & identities', d, `What is the value of ${f} ${ang}°?`, [`Standard table: ${f} ${ang}° = ${ans}.`], { tip: 'sin: √0/2, √1/2, √2/2, √3/2, √4/2 for 0°, 30°, 45°, 60°, 90°. cos is the same list reversed.' }), ans, ['0', '1', '1/2', '√3/2', '1/√2', '√3', '1/√3'].filter((x) => x !== ans)); }
    const cases = [
      { q: 'sin²θ + cos²θ = ?', a: '1', w: ['0', '2', 'tan²θ'], e: ['Pythagorean identity.'] },
      { q: '1 + tan²θ = ?', a: 'sec²θ', w: ['cosec²θ', 'cot²θ', '1'], e: ['Divide sin²θ + cos²θ = 1 by cos²θ.'] },
      { q: 'Value of sin 30° cos 60° + cos 30° sin 60°?', a: '1', w: ['1/2', '√3/2', '0'], e: ['= sin(30° + 60°) = sin 90° = 1.', 'Or directly: (1/2)(1/2) + (√3/2)(√3/2) = 1/4 + 3/4 = 1.'] },
      { q: 'If tan θ = 3/4 (θ acute), sin θ = ?', a: '3/5', w: ['4/5', '3/4', '5/3'], e: ['Opposite = 3, adjacent = 4 → hypotenuse 5.', 'sin θ = 3/5.'] },
      { q: 'If sin θ = 5/13 (θ acute), tan θ = ?', a: '5/12', w: ['12/13', '12/5', '13/12'], e: ['Opposite 5, hypotenuse 13 → adjacent 12.', 'tan θ = 5/12.'] },
      { q: 'sin(90° − θ) = ?', a: 'cos θ', w: ['sin θ', '−cos θ', 'tan θ'], e: ['Complementary angle identity.'] },
      { q: 'Value of (sin 45°)² + (cos 60°)²?', a: '3/4', w: ['1', '1/2', '5/4'], e: ['(1/√2)² + (1/2)² = 1/2 + 1/4 = 3/4.'] },
      { q: 'A 10 m ladder makes 60° with the ground. How high up the wall does it reach?', a: '5√3 m', w: ['5 m', '10√3 m', '10/√3 m'], e: ['Height = 10 sin 60° = 10 × √3/2 = 5√3 m.'] },
      { q: 'From a point 30 m from a tower\'s base, the angle of elevation of the top is 45°. Height of tower?', a: '30 m', w: ['30√3 m', '15 m', '10√3 m'], e: ['tan 45° = h/30 = 1 → h = 30 m.'] },
      { q: 'The shadow of a pole is √3 times its height. The sun\'s elevation is:', a: '30°', w: ['45°', '60°', '90°'], e: ['tan θ = h/(√3 h) = 1/√3 → θ = 30°.'] },
    ];
    const c = pick(r, cases); return mcq(r, D('Trigonometry', 'Standard values & identities', d, c.q, c.e), c.a, c.w);
  } },
  { subject: S, topic: 'Statistics', sub: 'Mean, median, mode', gen: (r, d) => {
    const n = d === 1 ? 5 : 7; const xs = Array.from({ length: n }, () => ri(r, 2, 40)); const ask = pick(r, ['mean', 'median', 'range']); const s = xs.slice().sort((a, b) => a - b);
    const val = ask === 'mean' ? xs.reduce((a, b) => a + b, 0) / n : ask === 'median' ? s[(n - 1) / 2] : s[n - 1] - s[0];
    return num(r, D('Statistics', 'Mean, median, mode', d, `Find the ${ask} of: ${xs.join(', ')}`, ask === 'mean' ? [`Sum = ${xs.reduce((a, b) => a + b, 0)}; n = ${n}.`, `Mean = ${fmt(val)}.`] : ask === 'median' ? [`Sorted: ${s.join(', ')}.`, `Middle (${(n + 1) / 2}th) value = ${val}.`] : [`Max − min = ${s[n - 1]} − ${s[0]} = ${val}.`], { expr: ask === 'mean' ? `(${xs.join('+')})/${n}` : `${val}`, trap: ask === 'median' ? 'Taking the middle value without sorting first.' : undefined, tip: 'Empirical relation: Mode = 3 Median − 2 Mean.' }), val, [xs[(n - 1) / 2], s[n - 1]], (x) => fmt(x), 1);
  } },
  { subject: S, topic: 'Probability (School)', sub: 'Cards & balls', gen: (r, d) => {
    const R0 = ri(r, 2, 9), B0 = ri(r, 2, 9), G0 = ri(r, 1, 6); const T0 = R0 + B0 + G0; const col = pick(r, ['red', 'blue', 'green']); const k = col === 'red' ? R0 : col === 'blue' ? B0 : G0; const not = d >= 2 && pick(r, [true, false]);
    if (pick(r, [0, 1]) && d === 1) { const c = pick(r, [{ q: 'a king', n: 4 }, { q: 'a red card', n: 26 }, { q: 'a heart', n: 13 }, { q: 'a face card', n: 12 }, { q: 'the ace of spades', n: 1 }, { q: 'a black king', n: 2 }]); return mcq(r, D('Probability (School)', 'Cards & balls', d, `A card is drawn from a well-shuffled deck of 52. What is the probability that it is ${c.q}?`, [`Favourable = ${c.n}; total = 52.`, `P = ${frac(c.n, 52)}.`]), frac(c.n, 52), [frac(c.n + 1, 52), frac(1, 13), frac(1, 4), frac(1, 2), frac(3, 13)].filter((x) => x !== frac(c.n, 52))); }
    const fav = not ? T0 - k : k;
    return mcq(r, D('Probability (School)', 'Cards & balls', d, `A bag has ${R0} red, ${B0} blue and ${G0} green balls. One ball is drawn at random. Find the probability that it is ${not ? 'not ' : ''}${col}.`, [`Total = ${T0}. Favourable = ${fav}.`, `P = ${frac(fav, T0)}.`], { alt: not ? [M('Complement', `P(not ${col}) = 1 − ${frac(k, T0)} = ${frac(fav, T0)}.`)] : undefined }), frac(fav, T0), [frac(k, T0 - k), frac(T0 - fav, T0), frac(fav, T0 + 1), frac(1, 3)].filter((x) => x !== frac(fav, T0)));
  } },
  { subject: S, topic: 'Surface Areas & Volumes', sub: 'Combinations of solids', gen: (r, d) => {
    const rad = 7 * ri(r, 1, 2), h = ri(r, 3, 12); const v = (22 / 7) * rad * rad * h + (2 / 3) * (22 / 7) * rad ** 3;
    return num(r, D('Surface Areas & Volumes', 'Combinations of solids', d, `A solid is a cylinder of radius ${rad} cm and height ${h} cm with a hemisphere of the same radius on top. Find its volume. (π = 22/7)`, [`Cylinder = πr²h = ${fmt((22 / 7) * rad * rad * h)}.`, `Hemisphere = ⅔πr³ = ${fmt((2 / 3) * (22 / 7) * rad ** 3)}.`, `Total = ${fmt(v)} cm³.`], { expr: `22/7*${rad}**2*${h}+2/3*22/7*${rad}**3`, alt: [M('Factor πr²', `V = πr²(h + ⅔r) = 22/7 × ${rad * rad} × (${h} + ${fmt((2 * rad) / 3)}) = ${fmt(v)}.`)] }), v, [(22 / 7) * rad * rad * h, v + (22 / 7) * rad ** 3 / 3], (x) => `${fmt(x)} cm³`);
  } },
  // ---------- Inter / JEE ----------
  { subject: S, topic: 'Logarithms', sub: 'Laws of logs', gen: (r, d) => {
    const b = pick(r, [2, 3, 5, 10]); const e1 = ri(r, 1, 4), e2 = ri(r, 1, 4); const ask = pick(r, ['prod', 'quot', 'pow']);
    const val = ask === 'prod' ? e1 + e2 : ask === 'quot' ? e1 - e2 : e1 * e2;
    const q = ask === 'prod' ? `log₍${b}₎(${b ** e1} × ${b ** e2})` : ask === 'quot' ? `log₍${b}₎(${b ** e1} ÷ ${b ** e2})` : `log₍${b}₎(${b ** e1}^${e2})`;
    return num(r, D('Logarithms', 'Laws of logs', d, `Evaluate ${q}.`, [ask === 'prod' ? 'log(xy) = log x + log y.' : ask === 'quot' ? 'log(x/y) = log x − log y.' : 'log(xⁿ) = n log x.', `= ${val}.`], { expr: ask === 'prod' ? `Math.round(Math.log(${b ** e1 * b ** e2})/Math.log(${b}))` : ask === 'quot' ? `Math.round(Math.log(${b ** e1}/${b ** e2})/Math.log(${b}))` : `Math.round(${e2}*Math.log(${b ** e1})/Math.log(${b}))` }), val, [ask === 'prod' ? e1 * e2 : e1 + e2, val + 1], String, 1);
  } },
  { subject: S, topic: 'Complex Numbers', sub: 'Modulus & operations', gen: (r, d) => {
    const trips = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]; const [a, b, m] = pick(r, trips); const sa = pick(r, [1, -1]), sb = pick(r, [1, -1]);
    if (d >= 2 && pick(r, [0, 1])) { const p = ri(r, -5, 5), q = ri(r, -5, 5), s = ri(r, -5, 5), t = ri(r, -5, 5); const re = p * s - q * t, im = p * t + q * s;
      return mcq(r, D('Complex Numbers', 'Modulus & operations', d, `(${p} ${sg(q)}i)(${s} ${sg(t)}i) = ?`, [`(a + bi)(c + di) = (ac − bd) + (ad + bc)i.`, `= ${re} ${sg(im)}i.`], { trap: 'Forgetting that i² = −1.' }), `${re} ${sg(im)}i`, [`${p * s + q * t} ${sg(im)}i`, `${re} ${sg(-im)}i`, `${p * s} ${sg(q * t)}i`]); }
    return num(r, D('Complex Numbers', 'Modulus & operations', d, `Find |z| for z = ${sa * a} ${sg(sb * b)}i.`, [`|z| = √(a² + b²) = √(${a * a} + ${b * b}) = ${m}.`], { expr: `Math.hypot(${a},${b})` }), m, [a + b, m * m], String, 1);
  } },
  { subject: S, topic: 'Sequences & Series', sub: 'Geometric progression', gen: (r, d) => {
    const a = ri(r, 1, 5), q = pick(r, [2, 3]), n = ri(r, 4, d === 1 ? 6 : 9); const Sn = (a * (q ** n - 1)) / (q - 1);
    return num(r, D('Sequences & Series', 'Geometric progression', d, `Find the sum of the first ${n} terms of the GP ${a}, ${a * q}, ${a * q * q}, …`, [`Sₙ = a(rⁿ − 1)/(r − 1) = ${a}(${q}^${n} − 1)/${q - 1} = ${Sn}.`], { expr: `${a}*(Math.pow(${q},${n})-1)/(${q}-1)` }), Sn, [a * q ** (n - 1), Sn + a * q ** n], String, a);
  } },
  { subject: S, topic: 'Permutations & Combinations', sub: 'Arrangements of letters', gen: (r, d) => {
    const words = d === 1 ? ['TABLE', 'MONEY', 'CRATE', 'PLANT'] : ['BANANA', 'LETTER', 'APPLE', 'COFFEE', 'SUCCESS', 'MISSION'];
    const w = pick(r, words); const cnt: Record<string, number> = {}; for (const c of w) cnt[c] = (cnt[c] || 0) + 1; const f = (n: number): number => (n <= 1 ? 1 : n * f(n - 1)); let den = 1; for (const v of Object.values(cnt)) den *= f(v); const ans = f(w.length) / den;
    const reps = Object.entries(cnt).filter(([, v]) => v > 1);
    return num(r, D('Permutations & Combinations', 'Arrangements of letters', d, `How many different arrangements can be made from the letters of the word ${w}?`, [`${w.length} letters${reps.length ? ' with repeats ' + reps.map(([k, v]) => `${k}×${v}`).join(', ') : ', all different'}.`, `Arrangements = ${w.length}!${reps.length ? ' / (' + reps.map(([, v]) => v + '!').join(' × ') + ')' : ''} = ${ans}.`], { expr: `${f(w.length)}/${den}`, trap: 'Forgetting to divide by the factorials of repeated letters.' }), ans, [f(w.length), ans * 2], String, Math.max(1, Math.round(ans / 10)));
  } },
  { subject: S, topic: 'Binomial Theorem', sub: 'General term', gen: (r, d) => {
    const n = ri(r, 4, d === 1 ? 6 : 9), k = ri(r, 1, n - 1), a = d === 1 ? 1 : ri(r, 1, 3); let C = 1; for (let i = 0; i < k; i++) C = (C * (n - i)) / (i + 1); const coef = C * a ** (n - k);
    return num(r, D('Binomial Theorem', 'General term', d, `Find the coefficient of x^${k} in (${a === 1 ? '' : a} + x)^${n}.`, [`T(r+1) = ⁿCᵣ a^(n−r) x^r with r = ${k}.`, `= ${n}C${k} × ${a}^${n - k} = ${C} × ${a ** (n - k)} = ${coef}.`], { expr: `${C}*Math.pow(${a},${n}-${k})` }), coef, [C, coef * a], String, Math.max(1, Math.round(coef / 10)));
  } },
  { subject: S, topic: 'Matrices & Determinants', sub: 'Determinant', gen: (r, d) => {
    if (d === 1) { const [a, b, c, e] = [ri(r, -6, 9), ri(r, -6, 9), ri(r, -6, 9), ri(r, -6, 9)]; const det = a * e - b * c;
      return num(r, D('Matrices & Determinants', 'Determinant', d, `Find the determinant of [[${a}, ${b}], [${c}, ${e}]].`, [`|A| = ad − bc = ${a}×${e} − ${b}×${c} = ${det}.`], { expr: `${a}*${e}-${b}*${c}` }), det, [a * e + b * c, -det], String, 1); }
    const m = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => ri(r, -4, 5))); const det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    return num(r, D('Matrices & Determinants', 'Determinant', d, `Find the determinant of [${m.map((row) => '[' + row.join(', ') + ']').join(', ')}].`, [`Expand along row 1: a(ei − fh) − b(di − fg) + c(dh − eg).`, `= ${det}.`], { expr: `(function(m){return m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0])})(${JSON.stringify(m)})`, alt: [M('Sarrus rule', 'Copy the first two columns to the right; add the three down-diagonal products and subtract the three up-diagonal products.')] }), det, [-det, det + 2], String, 3);
  } },
  { subject: S, topic: 'Limits', sub: 'Factorisation & standard limits', gen: (r, d) => {
    const a = ri(r, 1, 6), n = ri(r, 2, d === 1 ? 3 : 6); const ans = n * a ** (n - 1);
    return num(r, D('Limits', 'Factorisation & standard limits', d, `Evaluate lim(x→${a}) (x^${n} − ${a ** n})/(x − ${a}).`, [`Standard limit: lim(x→a) (xⁿ − aⁿ)/(x − a) = n·aⁿ⁻¹.`, `= ${n} × ${a}^${n - 1} = ${ans}.`], { expr: `${n}*Math.pow(${a},${n}-1)`, alt: [M("L'Hôpital", `Differentiate top and bottom: n xⁿ⁻¹ / 1 at x = ${a} → ${ans}.`)] }), ans, [a ** n, n * a ** n, (n - 1) * a ** (n - 1)], String, Math.max(1, a));
  } },
  { subject: S, topic: 'Differentiation', sub: 'Derivative at a point', gen: (r, d) => {
    const c3 = d === 1 ? 0 : ri(r, -3, 3), c2 = ri(r, -5, 5), c1 = ri(r, -9, 9), c0 = ri(r, -9, 9), x = ri(r, -3, 4); const val = 3 * c3 * x * x + 2 * c2 * x + c1;
    const f = `${c3 ? c3 + 'x³ ' : ''}${sg(c2)}x² ${sg(c1)}x ${sg(c0)}`.replace(/^\+ /, '');
    return num(r, D('Differentiation', 'Derivative at a point', d, `If f(x) = ${f}, find f′(${x}).`, [`f′(x) = ${c3 ? 3 * c3 + 'x² + ' : ''}${2 * c2}x + ${c1}.`, `f′(${x}) = ${val}.`], { expr: `3*${c3}*${x}*${x}+2*${c2}*${x}+${c1}` }), val, [val + c0, c3 * x ** 3 + c2 * x * x + c1 * x + c0], String, 1);
  } },
  { subject: S, topic: 'Integration', sub: 'Definite integral', gen: (r, d) => {
    const a = 0, b = ri(r, 1, 3), c2 = ri(r, 1, 3) * 3, c1 = ri(r, 0, 4) * 2, c0 = ri(r, 0, 5); const val = (c2 / 3) * b ** 3 + (c1 / 2) * b * b + c0 * b;
    return num(r, D('Integration', 'Definite integral', d, `Evaluate ∫₀^${b} (${c2}x² + ${c1}x + ${c0}) dx.`, [`Antiderivative: ${c2 / 3}x³ + ${c1 / 2}x² + ${c0}x.`, `From ${a} to ${b}: ${fmt(val)}.`], { expr: `${c2}/3*${b}**3+${c1}/2*${b}**2+${c0}*${b}` }), val, [c2 * b * b + c1 * b + c0, val * 2], (x) => fmt(x), Math.max(1, Math.round(val / 10)));
  } },
  { subject: S, topic: 'Straight Lines & Circles', sub: 'Slope, distance, circles', gen: (r, d) => {
    if (pick(r, [0, 1])) { const h = ri(r, -6, 6), k = ri(r, -6, 6), R = ri(r, 1, 9); const D2 = -2 * h, E = -2 * k, F = h * h + k * k - R * R;
      return mcq(r, D('Straight Lines & Circles', 'Slope, distance, circles', d, `Find the centre and radius of x² + y² ${sg(D2)}x ${sg(E)}y ${sg(F)} = 0.`, [`Centre = (−g, −f) = (${h}, ${k}).`, `Radius = √(g² + f² − c) = √(${h * h} + ${k * k} − (${F})) = ${R}.`]), `(${h}, ${k}), ${R}`, [`(${-h}, ${-k}), ${R}`, `(${h}, ${k}), ${R * R}`, `(${2 * h}, ${2 * k}), ${R}`]); }
    const a = nz(r, -6, 6), b = nz(r, -6, 6), c = ri(r, -10, 10); const x0 = ri(r, -5, 5), y0 = ri(r, -5, 5); const dist = Math.abs(a * x0 + b * y0 + c) / Math.hypot(a, b);
    return num(r, D('Straight Lines & Circles', 'Slope, distance, circles', d, `Find the perpendicular distance of (${x0}, ${y0}) from ${a}x ${sg(b)}y ${sg(c)} = 0.`, [`d = |ax₀ + by₀ + c|/√(a² + b²) = ${Math.abs(a * x0 + b * y0 + c)}/√${a * a + b * b} = ${fmt(dist)}.`], { expr: `Math.abs(${a}*${x0}+${b}*${y0}+${c})/Math.hypot(${a},${b})` }), dist, [Math.abs(a * x0 + b * y0 + c), dist + 1], (x) => fmt(x), 0.5);
  } },
  { subject: S, topic: 'Vectors', sub: 'Dot & cross product', gen: (r, d) => {
    const a = [ri(r, -5, 5), ri(r, -5, 5), ri(r, -5, 5)], b = [ri(r, -5, 5), ri(r, -5, 5), ri(r, -5, 5)]; const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const v = (x: number[]) => `${x[0]}i ${sg(x[1])}j ${sg(x[2])}k`;
    return num(r, D('Vectors', 'Dot & cross product', d, `Find a · b if a = ${v(a)} and b = ${v(b)}.`, [`a · b = a₁b₁ + a₂b₂ + a₃b₃ = ${a[0] * b[0]} + ${a[1] * b[1]} + ${a[2] * b[2]} = ${dot}.`], { expr: `${a[0]}*${b[0]}+${a[1]}*${b[1]}+${a[2]}*${b[2]}`, tip: 'If a · b = 0 the vectors are perpendicular.' }), dot, [dot + 2, -dot], String, 1);
  } },
  { subject: S, topic: 'Sets, Relations & Functions', sub: 'Counting with sets', gen: (r, d) => {
    const A = ri(r, 20, 60), B = ri(r, 20, 60), both = ri(r, 5, Math.min(A, B) - 2); const union = A + B - both;
    return num(r, D('Sets, Relations & Functions', 'Counting with sets', d, `In a class, ${A} students like tea, ${B} like coffee and ${both} like both. How many like at least one?`, [`n(A ∪ B) = n(A) + n(B) − n(A ∩ B) = ${A} + ${B} − ${both} = ${union}.`], { expr: `${A}+${B}-${both}`, alt: [M('Venn diagram', `Only tea = ${A - both}, only coffee = ${B - both}, both = ${both}; total = ${union}.`)] }), union, [A + B, union - both], String, 2);
  } },
];
void shuffle;

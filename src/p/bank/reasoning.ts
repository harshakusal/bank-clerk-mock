import { type GenDef, type Draft, ri, pick, num, mcq, shuffle } from '../core';

const S = 'reasoning';
const D = (topic: string, sub: string, d: 1 | 2 | 3, q: string, exp: string[], extra: Partial<Draft> = {}): Draft => ({ subject: S, topic, sub, d, q, exp, ...extra });
const M = (name: string, ...steps: string[]) => ({ name, steps });
const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const L = (i: number) => AL[((i % 26) + 26) % 26];
const pos = (c: string) => AL.indexOf(c) + 1;
const WORDS = ['GARDEN', 'PLANET', 'MOTHER', 'SILVER', 'BRIDGE', 'CANDLE', 'FOREST', 'WINTER', 'POCKET', 'ROCKET', 'MARKET', 'BOTTLE', 'TICKET', 'PENCIL', 'FLOWER', 'SCHOOL', 'BANKER', 'TRAVEL', 'NATION', 'CASTLE', 'DOCTOR', 'KNIGHT', 'LETTER', 'MIRROR'];
const DIRS = ['North', 'East', 'South', 'West'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const REASONING: GenDef[] = [
  { subject: S, topic: 'Coding-Decoding', sub: 'Letter shift', gen: (r, d) => {
    const k = d === 1 ? ri(r, 1, 3) : ri(r, 1, 5) * pick(r, [1, -1]); const [w1, w2] = shuffle(r, WORDS).slice(0, 2);
    const rev = d === 3 && pick(r, [true, false]);
    const enc = (w: string) => { const s = w.split('').map((c) => L(pos(c) - 1 + k)).join(''); return rev ? s.split('').reverse().join('') : s; };
    const ans = enc(w2);
    const wrong = [w2.split('').map((c) => L(pos(c) - 1 - k)).join(''), w2.split('').map((c) => L(pos(c) - 1 + k + 1)).join(''), rev ? w2.split('').map((c) => L(pos(c) - 1 + k)).join('') : ans.split('').reverse().join('')];
    return mcq(r, D('Coding-Decoding', 'Letter shift', d, `In a certain code, ${w1} is written as ${enc(w1)}. How is ${w2} written in that code?`, [`Compare letters: ${w1[0]} → ${enc(w1)[rev ? 5 : 0]} is a shift of ${k > 0 ? '+' : ''}${k}.`, rev ? 'Then the coded word is reversed.' : 'Every letter is shifted the same way.', `${w2} → ${ans}.`], { tip: 'Remember EJOTY: E=5, J=10, O=15, T=20, Y=25 for quick letter positions.', alt: [M('Opposite-letter check', `Check only the first and last letters of each option against the rule — eliminate fast.`)] }), ans, wrong);
  } },
  { subject: S, topic: 'Coding-Decoding', sub: 'Letter-number coding', gen: (r, d) => {
    const w = pick(r, WORDS.filter((x) => x.length <= 6)); const mode = d === 1 ? 'pos' : pick(r, ['pos', 'rev', 'sum']);
    const vals = w.split('').map((c) => (mode === 'rev' ? 27 - pos(c) : pos(c)));
    if (mode === 'sum') { const s = vals.reduce((a, b) => a + b, 0); return num(r, D('Coding-Decoding', 'Letter-number coding', d, `If each letter is coded as its position in the alphabet (A = 1 … Z = 26) and a word's code is the sum of its letters, what is the code for ${w}?`, [`${w.split('').map((c) => `${c}=${pos(c)}`).join(', ')}.`, `Sum = ${s}.`], { expr: `${s}` }), s, [s + 1, s - 2, s + 26], String, 3); }
    const ans = vals.join('-'); return mcq(r, D('Coding-Decoding', 'Letter-number coding', d, `If A = ${mode === 'rev' ? 26 : 1}, B = ${mode === 'rev' ? 25 : 2} … Z = ${mode === 'rev' ? 1 : 26}, how is ${w} coded?`, [`${w.split('').map((c, i) => `${c}=${vals[i]}`).join(', ')}.`]), ans, [vals.map((v) => 27 - v).join('-'), vals.map((v) => v + 1).join('-'), vals.slice().reverse().join('-')]);
  } },
  { subject: S, topic: 'Alphabet Test', sub: 'Letter position', gen: (r, d) => {
    const n = ri(r, 3, 12); const fromRight = pick(r, [true, false]); const ans = fromRight ? L(26 - n) : L(n - 1);
    if (d >= 2) { const m = ri(r, 2, 8); const p1 = fromRight ? 27 - n : n; const target = p1 + (pick(r, [1, -1]) * m); if (target < 1 || target > 26) return REASONING.find((g) => g.sub === 'Letter position')!.gen(r, 1);
      const dir = target > p1 ? 'right' : 'left';
      return mcq(r, D('Alphabet Test', 'Letter position', d, `In the English alphabet, which letter is ${m}th to the ${dir} of the ${n}th letter from the ${fromRight ? 'right' : 'left'}?`, [`${n}th from the ${fromRight ? 'right' : 'left'} = position ${p1} (${L(p1 - 1)}).`, `${m} to the ${dir} → position ${target} = ${L(target - 1)}.`], { tip: 'Position from right = 27 − position from left.' }), L(target - 1), [L(target), L(target - 2), L(26 - target)]); }
    return mcq(r, D('Alphabet Test', 'Letter position', d, `Which is the ${n}th letter from the ${fromRight ? 'right' : 'left'} end of the English alphabet?`, [fromRight ? `From right: position = 27 − ${n} = ${27 - n} → ${ans}.` : `Count from A: ${ans}.`]), ans, [L(n), L(n - 2), fromRight ? L(n - 1) : L(26 - n)]);
  } },
  { subject: S, topic: 'Analogy', sub: 'Number analogy', gen: (r, d) => {
    const rules = [{ f: (x: number) => x * x, t: 'n → n²' }, { f: (x: number) => x ** 3, t: 'n → n³' }, { f: (x: number) => x * x + 1, t: 'n → n² + 1' }, { f: (x: number) => x * x - x, t: 'n → n² − n' }, { f: (x: number) => 2 * x + 3, t: 'n → 2n + 3' }, { f: (x: number) => x * (x + 1), t: 'n → n(n + 1)' }];
    const R = pick(r, d === 1 ? rules.slice(0, 2) : rules); const a = ri(r, 2, 9); let b = ri(r, 2, 12); if (b === a) b++;
    const ans = R.f(b);
    return num(r, D('Analogy', 'Number analogy', d, `${a} : ${R.f(a)} :: ${b} : ?`, [`Rule: ${R.t}. ${a} → ${R.f(a)}.`, `${b} → ${ans}.`], { expr: `${ans}` }), ans, [ans + 1, ans - 1, b * b + b], String, Math.max(1, b));
  } },
  { subject: S, topic: 'Analogy', sub: 'Letter analogy', gen: (r, d) => {
    const k = ri(r, 1, 4); const a = ri(r, 0, 20), b = ri(r, 0, 20); const p1 = L(a) + L(a + 1), q1 = L(a + k) + L(a + 1 + k * (d >= 2 ? 2 : 1)); const p2 = L(b) + L(b + 1); const ans = L(b + k) + L(b + 1 + k * (d >= 2 ? 2 : 1));
    return mcq(r, D('Analogy', 'Letter analogy', d, `${p1} : ${q1} :: ${p2} : ?`, [`First letter moves +${k}, second letter moves +${k * (d >= 2 ? 2 : 1)}.`, `${p2} → ${ans}.`]), ans, [L(b + k) + L(b + 1 + k), L(b + k + 1) + L(b + 1 + k * 2), L(b - k) + L(b + 1 - k)]);
  } },
  { subject: S, topic: 'Classification (Odd One Out)', sub: 'Numbers', gen: (r, d) => {
    const kinds = [{ name: 'prime', ok: (x: number) => x > 1 && [2, 3, 5, 7, 11, 13].every((p) => x === p || x % p) }, { name: 'perfect square', ok: (x: number) => Number.isInteger(Math.sqrt(x)) }, { name: 'multiple of 7', ok: (x: number) => x % 7 === 0 }, { name: 'perfect cube', ok: (x: number) => Number.isInteger(Math.round(Math.cbrt(x))) && Math.round(Math.cbrt(x)) ** 3 === x }];
    const K = pick(r, d === 1 ? kinds.slice(0, 2) : kinds); const good: number[] = []; let guard = 0;
    while (good.length < 3 && guard++ < 500) { const x = ri(r, 2, 150); if (K.ok(x) && !good.includes(x)) good.push(x); }
    let odd = ri(r, 2, 150); while (K.ok(odd)) odd = ri(r, 2, 150);
    return mcq(r, D('Classification (Odd One Out)', 'Numbers', d, `Find the odd one out: ${shuffle(r, [...good, odd]).join(', ')}`, [`${good.join(', ')} are each a ${K.name}; ${odd} is not.`]), String(odd), good.map(String));
  } },
  { subject: S, topic: 'Direction Sense', sub: 'Final direction & distance', gen: (r, d) => {
    const steps = d === 1 ? 2 : d === 2 ? 3 : 4; let x = 0, y = 0, h = ri(r, 0, 3); const parts: string[] = [];
    for (let i = 0; i < steps; i++) { if (i > 0) { const t = pick(r, [1, -1]); h = (h + t + 4) % 4; parts.push(`turns ${t > 0 ? 'right' : 'left'} and walks`); } else parts.push(`walks`); const m = ri(r, 1, 6) * 5; parts[i] += ` ${m} m${i === 0 ? ' ' + DIRS[h] : ''}`; x += [0, 1, 0, -1][h] * m; y += [1, 0, -1, 0][h] * m; }
    if (x === 0 && y === 0) return REASONING.find((g) => g.sub === 'Final direction & distance')!.gen(r, d);
    const dist = Math.hypot(x, y); const ns = y > 0 ? 'North' : y < 0 ? 'South' : ''; const ew = x > 0 ? 'East' : x < 0 ? 'West' : ''; const dir = ns && ew ? `${ns}-${ew}` : ns || ew;
    const ask = Number.isInteger(dist) ? 'dist' : 'dir';
    const narrative = `Ravi ${parts.join(', then ')}.`;
    const exp = [`Track the moves on a grid (East = +x, North = +y).`, `Final position: (${x}, ${y}) m from start.`, ask === 'dist' ? `Distance = √(${x}² + ${y}²) = ${dist} m.` : `Direction from start: ${dir}.`];
    if (ask === 'dist') return num(r, D('Direction Sense', 'Final direction & distance', d, `${narrative} How far is he from the starting point?`, exp, { expr: `Math.hypot(${x},${y})`, alt: [M('Pythagorean triples', 'Spot 3-4-5, 5-12-13, 6-8-10 shapes to skip the square root.')] }), dist, [Math.abs(x) + Math.abs(y)], (v) => `${v} m`, 5);
    return mcq(r, D('Direction Sense', 'Final direction & distance', d, `${narrative} In which direction is he now from the starting point?`, exp, { tip: 'Turning right = clockwise. Draw every step — never do it in your head.' }), dir, ['North', 'South', 'East', 'West', 'North-East', 'North-West', 'South-East', 'South-West'].filter((v) => v !== dir).sort(() => r() - 0.5));
  } },
  { subject: S, topic: 'Blood Relations', sub: 'Family tree', gen: (r, d) => {
    const males = ['Arjun', 'Rohan', 'Kiran', 'Vikram', 'Suresh', 'Dev', 'Manoj', 'Prakash', 'Nikhil', 'Harish'];
    const females = ['Meera', 'Kavya', 'Priya', 'Ananya', 'Neha', 'Sita', 'Divya', 'Lakshmi', 'Pooja', 'Rekha'];
    const shM = shuffle(r, males), shF = shuffle(r, females);
    const [m1, m2, m3] = shM, [f1, f2, f3] = shF;
    if (d === 1) {
      const cases = [
        { q: `${m1} is the brother of ${f1}. ${f1} is the mother of ${m2}. How is ${m1} related to ${m2}?`, a: 'Maternal uncle', w: ['Father', 'Paternal uncle', 'Brother'], e: [`${f1} is ${m2}'s mother.`, `${m1} is ${f1}'s brother → ${m1} is ${m2}'s maternal uncle.`] },
        { q: `${f1} is the sister of ${m1}. ${m1} is the father of ${f2}. How is ${f1} related to ${f2}?`, a: 'Paternal aunt', w: ['Mother', 'Maternal aunt', 'Sister'], e: [`${m1} is ${f2}'s father.`, `${f1} is ${m1}'s sister → ${f1} is ${f2}'s paternal aunt.`] },
        { q: `${m1} is the father of ${m2}. ${m2} is the father of ${f1}. How is ${m1} related to ${f1}?`, a: 'Paternal grandfather', w: ['Father', 'Uncle', 'Maternal grandfather'], e: [`${m1} is the father of ${f1}'s father (${m2}).`, `Therefore ${m1} is ${f1}'s paternal grandfather.`] },
        { q: `${f1} is the daughter of ${m1}. ${m1} is the husband of ${f2}. How is ${f2} related to ${f1}?`, a: 'Mother', w: ['Aunt', 'Sister', 'Grandmother'], e: [`${m1} and ${f2} are a married couple.`, `Since ${f1} is ${m1}'s daughter, ${f2} is ${f1}'s mother.`] },
        { q: `${m1} is the son of ${f1}. ${f2} is the sister of ${m1}. How is ${f2} related to ${f1}?`, a: 'Daughter', w: ['Niece', 'Sister', 'Mother'], e: [`${m1} and ${f2} are siblings.`, `Since ${m1} is ${f1}'s son, ${f2} is ${f1}'s daughter.`] },
        { q: `${m1} is the husband of ${f1}. ${m2} is the brother of ${f1}. How is ${m2} related to ${m1}?`, a: 'Brother-in-law', w: ['Brother', 'Cousin', 'Father-in-law'], e: [`${m2} is the brother of ${m1}'s wife (${f1}).`, `Wife's brother is brother-in-law.`] },
      ];
      const c = pick(r, cases);
      return mcq(r, D('Blood Relations', 'Family tree', 1, c.q, c.e, { tip: 'Draw the tree: + for male, − for female, = for couples, vertical lines for generations.' }), c.a, c.w);
    }
    if (d === 2) {
      const cases = [
        { q: `Pointing to a photograph of ${m2}, ${f1} says, "He is the only son of my father's father." How is ${m2} related to ${f1}?`, a: 'Father', w: ['Uncle', 'Brother', 'Grandfather'], e: [`${f1}'s father's father is her paternal grandfather.`, `The only son of her grandfather is her father → ${m2} is ${f1}'s father.`] },
        { q: `Pointing to ${f2}, ${m1} says, "She is the daughter of the only son of my grandfather." How is ${f2} related to ${m1}?`, a: 'Sister', w: ['Cousin', 'Niece', 'Aunt'], e: [`The only son of ${m1}'s grandfather is ${m1}'s father.`, `Daughter of ${m1}'s father is ${m1}'s sister.`] },
        { q: `${m1} is the brother of ${m2}. ${f1} is the daughter of ${m2}. ${f2} is the mother of ${m1}. How is ${f2} related to ${f1}?`, a: 'Paternal grandmother', w: ['Mother', 'Aunt', 'Maternal grandmother'], e: [`${m1} and ${m2} are brothers, so ${f2} is also ${m2}'s mother.`, `Since ${f1} is ${m2}'s daughter, ${f2} is ${f1}'s paternal grandmother.`] },
        { q: `${f1} is the wife of ${m1}. ${m2} is the brother of ${m1}. ${f2} is the daughter of ${m2}. How is ${f2} related to ${m1}?`, a: 'Niece', w: ['Daughter', 'Sister', 'Cousin'], e: [`${f2} is the daughter of ${m1}'s brother (${m2}).`, `Brother's daughter is niece.`] },
        { q: `${m1} and ${f1} are married. ${m2} is the son of ${m1}. ${f2} is the wife of ${m2}. How is ${f2} related to ${f1}?`, a: 'Daughter-in-law', w: ['Daughter', 'Sister-in-law', 'Niece'], e: [`${m2} is the son of ${m1} and ${f1}.`, `${f2} is ${m2}'s wife → ${f2} is ${f1}'s daughter-in-law.`] },
        { q: `${m1} is the son of ${m2}. ${f1} is the sister of ${m2}. ${m3} is the son of ${f1}. How is ${m3} related to ${m1}?`, a: 'Cousin', w: ['Brother', 'Nephew', 'Uncle'], e: [`${m2} and ${f1} are siblings.`, `Their sons ${m1} and ${m3} are first cousins.`] },
      ];
      const c = pick(r, cases);
      return mcq(r, D('Blood Relations', 'Family tree', 2, c.q, c.e, { tip: 'Trace step by step from "my" backwards when solving pointing-to-a-photo questions.' }), c.a, c.w);
    }
    // d === 3: Coded Blood Relations (IBPS/SBI PO & SSC CGL style)
    const L5 = shuffle(r, ['P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W']).slice(0, 4);
    const [A, B, C, E] = L5;
    const legend = 'If X + Y means "X is the father of Y", X − Y means "X is the mother of Y", X × Y means "X is the brother of Y", and X ÷ Y means "X is the sister of Y"';
    const coded = [
      { expr: `${A} + ${B} × ${C} − ${E}`, ask: `how is ${A} related to ${E}?`, a: 'Maternal grandfather', w: ['Paternal grandfather', 'Father', 'Uncle'], e: [`${A} + ${B}: ${A} is father of ${B}; ${B} × ${C}: ${B} is brother of ${C} → ${A} is also father of ${C}.`, `${C} − ${E}: ${C} is mother of ${E} → ${A} is ${E}'s maternal grandfather.`] },
      { expr: `${A} × ${B} − ${C} ÷ ${E}`, ask: `how is ${A} related to ${E}?`, a: 'Maternal uncle', w: ['Paternal uncle', 'Father', 'Brother'], e: [`${B} − ${C}: ${B} is mother of ${C}; ${C} ÷ ${E}: ${C} is sister of ${E} → ${B} is mother of ${E}.`, `${A} × ${B}: ${A} is brother of ${B} → ${A} is ${E}'s maternal uncle.`] },
      { expr: `${A} ÷ ${B} + ${C} × ${E}`, ask: `how is ${A} related to ${E}?`, a: 'Paternal aunt', w: ['Maternal aunt', 'Mother', 'Sister'], e: [`${B} + ${C}: ${B} is father of ${C}; ${C} × ${E}: ${C} is brother of ${E} → ${B} is father of ${E}.`, `${A} ÷ ${B}: ${A} is sister of ${B} → ${A} is ${E}'s paternal aunt.`] },
      { expr: `${A} − ${B} + ${C} ÷ ${E}`, ask: `how is ${A} related to ${E}?`, a: 'Paternal grandmother', w: ['Maternal grandmother', 'Mother', 'Aunt'], e: [`${B} + ${C} and ${C} ÷ ${E} make ${B} the father of ${E}.`, `${A} − ${B} makes ${A} the mother of ${B} → ${A} is ${E}'s paternal grandmother.`] },
    ];
    const c = pick(r, coded);
    return mcq(r, D('Blood Relations', 'Family tree', 3, `${legend}, then in the expression "${c.expr}", ${c.ask}`, c.e, { tip: 'Decode from right to left (or draw generation levels) and mark gender at every step.' }), c.a, c.w);
  } },
  { subject: S, topic: 'Clock & Calendar', sub: 'Clock angle', gen: (r, d) => {
    const h = ri(r, 1, 12), m = d === 1 ? pick(r, [0, 30]) : pick(r, [10, 15, 20, 25, 35, 40, 45, 50]); let ang = Math.abs(30 * h - 5.5 * m) % 360; if (ang > 180) ang = 360 - ang;
    return num(r, D('Clock & Calendar', 'Clock angle', d, `What is the smaller angle between the hour and minute hands at ${h}:${String(m).padStart(2, '0')}?`, [`Angle = |30H − 5.5M| = |${30 * h} − ${5.5 * m}| = ${fmt2(Math.abs(30 * h - 5.5 * m) % 360)}°.`, ang !== Math.abs(30 * h - 5.5 * m) % 360 ? `Smaller angle = 360 − that = ${ang}°.` : `That is the smaller angle: ${ang}°.`], { expr: `(function(a){a=a%360;return a>180?360-a:a})(Math.abs(30*${h}-5.5*${m}))`, alt: [M('Minute-space method', `Minute hand gains 5.5° per minute on the hour hand; at ${h}:00 the gap is ${(30 * h) % 360}°. Adjust by 5.5 × ${m}.`)] }), ang, [Math.abs(30 * h - 6 * m) % 180], (x) => `${x}°`, 5);
  } },
  { subject: S, topic: 'Clock & Calendar', sub: 'Day of the week', gen: (r, d) => {
    const start = ri(r, 0, 6), add = d === 1 ? ri(r, 8, 40) : ri(r, 50, 400); const ans = DAYS[(start + add) % 7];
    return mcq(r, D('Clock & Calendar', 'Day of the week', d, `If today is ${DAYS[start]}, what day will it be after ${add} days?`, [`${add} ÷ 7 leaves ${add % 7} odd days.`, `${DAYS[start]} + ${add % 7} = ${ans}.`], { tip: 'Odd days: only the remainder after dividing by 7 matters. Normal year = 1 odd day, leap year = 2.' }), ans, DAYS.filter((x) => x !== ans));
  } },
  { subject: S, topic: 'Order & Ranking', sub: 'Position in a row', gen: (r, d) => {
    const n = ri(r, 15, 60), p = ri(r, 2, n - 1);
    if (d >= 2) { const q = ri(r, 2, 15); const total = p + q - 1; return num(r, D('Order & Ranking', 'Position in a row', d, `In a row, Riya is ${p}th from the left and ${q}th from the right. How many people are in the row?`, [`Total = left + right − 1 = ${p} + ${q} − 1 = ${total}.`], { expr: `${p}+${q}-1`, trap: 'Forgetting to subtract 1 (Riya is counted twice).' }), total, [p + q, p + q + 1], String, 1); }
    return num(r, D('Order & Ranking', 'Position in a row', d, `In a row of ${n} students, Arjun is ${p}th from the left. What is his position from the right?`, [`Right position = total − left + 1 = ${n} − ${p} + 1 = ${n - p + 1}.`], { expr: `${n}-${p}+1` }), n - p + 1, [n - p, n - p + 2], String, 1);
  } },
  { subject: S, topic: 'Mathematical Operations', sub: 'Symbol substitution', gen: (r, d) => {
    const a = ri(r, 10, 60), b = ri(r, 2, 9), c = ri(r, 2, 9), e = ri(r, 2, 20) * b; const ans = a + e / b - c;
    return num(r, D('Mathematical Operations', 'Symbol substitution', d, `If '×' means '+', '÷' means '−', '+' means '÷' and '−' means '×', find: ${a} × ${e} + ${b} ÷ ${c} = ?`, [`Replace symbols: ${a} + ${e} ÷ ${b} − ${c}.`, `= ${a} + ${e / b} − ${c} = ${ans}.`], { expr: `${a}+${e}/${b}-${c}`, trap: 'Applying BODMAS before replacing the symbols.' }), ans, [a * e + b - c, (a + e) / b - c], String, 2);
  } },
  { subject: S, topic: 'Series', sub: 'Letter series', gen: (r, d) => {
    const s = ri(r, 0, 10), k = ri(r, 1, d === 1 ? 2 : 4), inc = d === 3 ? 1 : 0; const terms: string[] = []; let p = s, step = k;
    for (let i = 0; i < 6; i++) { terms.push(L(p) + (d >= 2 ? L(p + 2) : '')); p += step; step += inc; }
    const hole = 4; const ans = terms[hole];
    return mcq(r, D('Series', 'Letter series', d, `Find the next/missing term: ${terms.map((t, i) => (i === hole ? '?' : t)).join(', ')}`, [`The first letter moves +${k}${inc ? ' (gap grows by 1 each time)' : ''}${d >= 2 ? '; the second letter is always 2 ahead of the first' : ''}.`, `? = ${ans}.`]), ans, [terms[hole - 1].split('').map((c) => L(pos(c))).join(''), terms[hole].split('').map((c) => L(pos(c))).join(''), terms[hole].split('').map((c) => L(pos(c) - 2)).join('')]);
  } },
  { subject: S, topic: 'Syllogism', sub: 'Two statements', gen: (r, d) => {
    const nouns = shuffle(r, ['pens', 'books', 'cups', 'birds', 'trees', 'cars', 'doctors', 'rings', 'boxes', 'chairs']); const [A, B, C] = nouns;
    const cases = [
      { s: [`All ${A} are ${B}.`, `All ${B} are ${C}.`], c: [`All ${A} are ${C}.`, `Some ${C} are ${A}.`], a: 'Both I and II follow', e: [`A ⊂ B ⊂ C, so all ${A} are ${C} (I).`, `Since ${A} exist and are all ${C}, some ${C} are ${A} (II).`] },
      { s: [`Some ${A} are ${B}.`, `All ${B} are ${C}.`], c: [`Some ${A} are ${C}.`, `All ${C} are ${A}.`], a: 'Only I follows', e: [`The ${A} that are ${B} are also ${C} → I follows.`, `Nothing says every ${C} is ${A} → II does not follow.`] },
      { s: [`All ${A} are ${B}.`, `No ${B} is ${C}.`], c: [`No ${A} is ${C}.`, `Some ${C} are ${A}.`], a: 'Only I follows', e: [`${A} lie inside ${B}, which never meets ${C} → No ${A} is ${C}.`, `II contradicts I.`] },
      { s: [`Some ${A} are ${B}.`, `Some ${B} are ${C}.`], c: [`Some ${A} are ${C}.`, `No ${A} is ${C}.`], a: 'Either I or II follows', e: [`No definite link between ${A} and ${C}.`, `But I and II form a complementary pair (some / no) → Either I or II.`] },
      { s: [`No ${A} is ${B}.`, `Some ${B} are ${C}.`], c: [`Some ${C} are not ${A}.`, `Some ${A} are ${C}.`], a: 'Only I follows', e: [`The ${C} that are ${B} cannot be ${A} → some ${C} are not ${A}.`, `II is not certain.`] },
    ];
    const c = pick(r, cases);
    return mcq(r, D('Syllogism', 'Two statements', d, `Statements:\n${c.s.join('\n')}\n\nConclusions:\nI. ${c.c[0]}\nII. ${c.c[1]}`, c.e, { tip: 'Draw the minimum-overlap Venn diagram; a conclusion follows only if it is true in every possible diagram.' }), c.a, ['Only I follows', 'Only II follows', 'Both I and II follow', 'Neither I nor II follows', 'Either I or II follows'].filter((x) => x !== c.a), 5);
  } },
  { subject: S, topic: 'Inequality', sub: 'Direct inequality', gen: (r, d) => {
    const vars = shuffle(r, ['P', 'Q', 'R', 'S', 'T', 'U']).slice(0, 5); const ops = Array.from({ length: 4 }, () => pick(r, ['>', '≥', '=', '<', '≤']));
    // keep chain one-directional or mixed per difficulty
    if (d === 1) for (let i = 0; i < 4; i++) ops[i] = pick(r, ['>', '≥', '=']);
    const chain = vars.map((v, i) => v + (i < 4 ? ` ${ops[i]} ` : '')).join('');
    const rel = (i: number, j: number) => { // relation between vars[i] and vars[j], i<j
      let strict = false, dir = 0; for (let k = i; k < j; k++) { const o = ops[k]; const dd = o === '>' || o === '≥' ? 1 : o === '<' || o === '≤' ? -1 : 0; if (dd && dir && dd !== dir) return null; if (dd) dir = dd; if (o === '>' || o === '<') strict = true; }
      return dir === 0 ? '=' : dir > 0 ? (strict ? '>' : '≥') : (strict ? '<' : '≤'); };
    const i = 0, j = ri(r, 2, 4); const t = rel(i, j); const claim = pick(r, ['>', '<', '≥', '≤', '=']);
    const follows = t !== null && (t === claim || (claim === '≥' && (t === '>' || t === '=')) || (claim === '≤' && (t === '<' || t === '=')));
    return mcq(r, D('Inequality', 'Direct inequality', d, `Statement: ${chain}\n\nConclusion: ${vars[i]} ${claim} ${vars[j]}\nDoes the conclusion definitely follow?`, [t === null ? `The signs between ${vars[i]} and ${vars[j]} point in opposite directions → no definite relation.` : `Between ${vars[i]} and ${vars[j]} the combined relation is ${vars[i]} ${t} ${vars[j]}.`, follows ? 'So the conclusion follows.' : 'So the conclusion does not definitely follow.'], { tip: 'Read the chain between the two letters only; any opposite sign breaks the relation.' }), follows ? 'Yes, it follows' : 'No, it does not follow', [follows ? 'No, it does not follow' : 'Yes, it follows', 'Only if all signs are strict', 'Cannot be determined from any statement']);
  } },
];
function fmt2(n: number) { return String(Math.round(n * 100) / 100); }

import { type GenDef, type Draft, ri, pick, num, mcq } from '../core';

const S = 'cs';
const D = (topic: string, sub: string, d: 1 | 2 | 3, q: string, exp: string[], extra: Partial<Draft> = {}): Draft => ({ subject: S, topic, sub, d, q, exp, ...extra });
const M = (name: string, ...steps: string[]) => ({ name, steps });

export const CS: GenDef[] = [
  { subject: S, topic: 'Digital Logic & Number Systems', sub: 'Base conversion', gen: (r, d) => {
    const n = ri(r, d === 1 ? 5 : 20, d === 1 ? 31 : d === 2 ? 255 : 4095); const k = pick(r, d === 1 ? ['d2b', 'b2d'] : ['d2b', 'b2d', 'd2h', 'h2d', 'd2o']);
    const b = n.toString(2), h = n.toString(16).toUpperCase(), o = n.toString(8);
    const map: Record<string, [string, string, string[]]> = {
      d2b: [`Convert (${n})₁₀ to binary.`, b, [`Divide by 2 repeatedly and read remainders bottom-up → ${b}.`]],
      b2d: [`Convert (${b})₂ to decimal.`, String(n), [`Sum of place values: ${b.split('').map((c, i) => (c === '1' ? 2 ** (b.length - 1 - i) : 0)).filter(Boolean).join(' + ')} = ${n}.`]],
      d2h: [`Convert (${n})₁₀ to hexadecimal.`, h, [`Divide by 16: remainders read bottom-up → ${h}.`]],
      h2d: [`Convert (${h})₁₆ to decimal.`, String(n), [`${h.split('').map((c, i) => `${c}×16^${h.length - 1 - i}`).join(' + ')} = ${n}.`]],
      d2o: [`Convert (${n})₁₀ to octal.`, o, [`Divide by 8: remainders bottom-up → ${o}.`]],
    };
    const [q, a, e] = map[k]; const alt = (x: number) => (k === 'd2b' ? x.toString(2) : k === 'd2h' ? x.toString(16).toUpperCase() : k === 'd2o' ? x.toString(8) : String(x));
    return mcq(r, D('Digital Logic & Number Systems', 'Base conversion', d, q, e, { alt: [M('Grouping trick', 'Binary ↔ octal: group 3 bits; binary ↔ hex: group 4 bits from the right.')] }), a, [alt(n + 1), alt(n - 1), alt(n + 2), alt(n ^ 4)]);
  } },
  { subject: S, topic: 'Digital Logic & Number Systems', sub: 'Bitwise operations', gen: (r, d) => {
    const a = ri(r, 1, 63), b = ri(r, 1, 63); const op = pick(r, d === 1 ? ['&', '|'] : ['&', '|', '^', '<<', '>>']); const k = ri(r, 1, 3);
    const val = op === '&' ? a & b : op === '|' ? a | b : op === '^' ? a ^ b : op === '<<' ? a << k : a >> k; const rhs = op === '<<' || op === '>>' ? k : b;
    return num(r, D('Digital Logic & Number Systems', 'Bitwise operations', d, `What is the value of ${a} ${op} ${rhs} (integers)?`, [`${a} = ${a.toString(2).padStart(6, '0')}${op.length === 1 ? `, ${b} = ${b.toString(2).padStart(6, '0')}` : ''}.`, `${op === '<<' ? `Left shift by ${k} = × 2^${k}` : op === '>>' ? `Right shift by ${k} = ÷ 2^${k} (floor)` : `Apply ${op} bit by bit`} → ${val}.`], { expr: `${a}${op}${rhs}` }), val, [a & b ^ 1, a + rhs, val + 1], String, 1);
  } },
  { subject: S, topic: 'Digital Logic & Number Systems', sub: "Two's complement", gen: (r, d) => {
    const n = ri(r, 1, 120); const tc = ((256 - n) & 255).toString(2).padStart(8, '0');
    return mcq(r, D('Digital Logic & Number Systems', "Two's complement", d, `What is the 8-bit two's complement representation of −${n}?`, [`+${n} = ${n.toString(2).padStart(8, '0')}.`, `Invert the bits and add 1 → ${tc}.`], { alt: [M('Shortcut', 'Copy bits from the right up to and including the first 1, then invert the rest.')] }), tc, [n.toString(2).padStart(8, '0'), ((255 - n) & 255).toString(2).padStart(8, '0'), ((257 - n) & 255).toString(2).padStart(8, '0')]);
  } },
  { subject: S, topic: 'Algorithms & Complexity', sub: 'Loop complexity', gen: (r, d) => {
    const cases = [
      { c: 'for (i = 0; i < n; i++)\n  for (j = 0; j < n; j++)\n    x++;', a: 'O(n²)', w: ['O(n)', 'O(n log n)', 'O(log n)'], e: ['Two nested loops each running n times → n × n.'] },
      { c: 'for (i = 1; i < n; i = i * 2)\n  x++;', a: 'O(log n)', w: ['O(n)', 'O(√n)', 'O(n log n)'], e: ['i doubles each time: 1, 2, 4, … → about log₂ n iterations.'] },
      { c: 'for (i = 0; i < n; i++)\n  for (j = 1; j < n; j = j * 2)\n    x++;', a: 'O(n log n)', w: ['O(n²)', 'O(log n)', 'O(n)'], e: ['Outer n times × inner log n times.'] },
      { c: 'for (i = 0; i < n; i++)\n  for (j = 0; j < i; j++)\n    x++;', a: 'O(n²)', w: ['O(n)', 'O(n log n)', 'O(n³)'], e: ['Total = 0 + 1 + … + (n − 1) = n(n − 1)/2 → O(n²).'] },
      { c: 'i = n;\nwhile (i > 0) { x++; i = i / 3; }', a: 'O(log n)', w: ['O(n)', 'O(n/3)', 'O(1)'], e: ['Dividing by 3 each time → log₃ n iterations.'] },
      { c: 'for (i = 1; i * i <= n; i++)\n  x++;', a: 'O(√n)', w: ['O(n)', 'O(log n)', 'O(n²)'], e: ['Runs while i² ≤ n → i up to √n.'] },
      { c: 'for (i = 0; i < n; i++)\n  for (j = 0; j < n; j++)\n    for (k = 0; k < n; k++)\n      x++;', a: 'O(n³)', w: ['O(n²)', 'O(3n)', 'O(n log n)'], e: ['Three nested n-loops.'] },
      { c: 'for (i = 0; i < n; i++) x++;\nfor (j = 0; j < n; j++) y++;', a: 'O(n)', w: ['O(n²)', 'O(2ⁿ)', 'O(log n)'], e: ['Two separate loops: n + n = 2n → O(n).'] },
    ];
    const c = pick(r, cases); return mcq(r, D('Algorithms & Complexity', 'Loop complexity', d, `What is the time complexity of:\n\n${c.c}`, c.e, { tip: 'Nested → multiply; sequential → add; halving/doubling → log.' }), c.a, c.w);
  } },
  { subject: S, topic: 'Data Structures', sub: 'Stack & queue simulation', gen: (r, d) => {
    const ops: string[] = []; const arr: number[] = []; const isStack = pick(r, [true, false]); let next = 1;
    for (let i = 0; i < (d === 1 ? 5 : 8); i++) { if (arr.length > 1 && r() < 0.4) { ops.push(isStack ? 'pop()' : 'dequeue()'); if (isStack) arr.pop(); else arr.shift(); } else { const v = next * 10; next++; ops.push(isStack ? `push(${v})` : `enqueue(${v})`); arr.push(v); } }
    const st = arr, qu = arr, cont = arr;
    const ans = isStack ? String(st[st.length - 1]) : String(qu[0]);
    return mcq(r, D('Data Structures', 'Stack & queue simulation', d, `Starting with an empty ${isStack ? 'stack' : 'queue'}, perform: ${ops.join(', ')}. What is at the ${isStack ? 'top' : 'front'}?`, [`${isStack ? 'Stack is LIFO: the last pushed item comes out first.' : 'Queue is FIFO: the first enqueued item leaves first.'}`, `Final ${isStack ? 'stack (bottom→top)' : 'queue (front→rear)'}: [${cont.join(', ')}] → ${ans}.`]), ans, ['10', '20', '30', '40', '50', '60', '70', '80'].filter((x) => x !== ans));
  } },
  { subject: S, topic: 'Data Structures', sub: 'Trees & graphs counting', gen: (r, d) => {
    const k = pick(r, ['nodes', 'edges', 'leaves', 'height']); const h = ri(r, 2, d === 1 ? 4 : 8); const n = ri(r, 5, 40);
    if (k === 'nodes') return num(r, D('Data Structures', 'Trees & graphs counting', d, `What is the maximum number of nodes in a binary tree of height ${h} (root at height 0)?`, [`Max nodes = 2^(h+1) − 1 = 2^${h + 1} − 1 = ${2 ** (h + 1) - 1}.`], { expr: `Math.pow(2,${h}+1)-1` }), 2 ** (h + 1) - 1, [2 ** h, 2 ** h - 1, 2 ** (h + 1)], String, 1);
    if (k === 'edges') return num(r, D('Data Structures', 'Trees & graphs counting', d, `A tree has ${n} nodes. How many edges does it have?`, [`Every tree with n nodes has n − 1 edges → ${n - 1}.`], { expr: `${n}-1` }), n - 1, [n, n + 1, 2 * n], String, 1);
    if (k === 'leaves') return num(r, D('Data Structures', 'Trees & graphs counting', d, `A full binary tree has ${n} internal nodes. How many leaves does it have?`, [`In a full binary tree, leaves = internal + 1 = ${n + 1}.`], { expr: `${n}+1` }), n + 1, [n, 2 * n, n - 1], String, 1);
    return num(r, D('Data Structures', 'Trees & graphs counting', d, `What is the maximum number of edges in a simple undirected graph with ${n} vertices?`, [`n(n − 1)/2 = ${n}×${n - 1}/2 = ${(n * (n - 1)) / 2}.`], { expr: `${n}*(${n}-1)/2` }), (n * (n - 1)) / 2, [n * (n - 1), n * n], String, n);
  } },
  { subject: S, topic: 'Programming (C/Java/Python)', sub: 'Output prediction', gen: (r, d) => {
    const a = ri(r, 2, 9), b = ri(r, 2, 9), n = ri(r, 3, 7);
    const cases = [
      () => { const v = a * b % 7; return { q: `int a = ${a}, b = ${b};\nprintf("%d", a * b % 7);`, a: String(v), e: [`* and % have equal precedence, left to right: (${a}×${b}) % 7 = ${a * b} % 7 = ${v}.`], w: [String(a * (b % 7)), String(v + 1), String(a * b)] }; },
      () => { const x = a; return { q: `int a = ${x};\nint b = a++ + 10;\nprintf("%d %d", a, b);`, a: `${x + 1} ${x + 10}`, e: ['a++ uses the old value, then increments.', `b = ${x} + 10 = ${x + 10}; a becomes ${x + 1}.`], w: [`${x} ${x + 10}`, `${x + 1} ${x + 11}`, `${x} ${x + 11}`] }; },
      () => { let s = 0; for (let i = 1; i <= n; i++) s += i; return { q: `int s = 0;\nfor (int i = 1; i <= ${n}; i++) s += i;\nprintf("%d", s);`, a: String(s), e: [`Sum 1..${n} = ${n}(${n}+1)/2 = ${s}.`], w: [String(s - n), String(s + n + 1), String(n * n)] }; },
      () => { const f = (k: number): number => (k <= 1 ? 1 : k * f(k - 1)); return { q: `int f(int k) { return k <= 1 ? 1 : k * f(k - 1); }\nprintf("%d", f(${n}));`, a: String(f(n)), e: [`Recursive factorial: ${n}! = ${f(n)}.`], w: [String(f(n - 1)), String(n * n), String(f(n) / 2)] }; },
      () => { const v = Math.floor(a * 10 / b); return { q: `int x = ${a * 10}, y = ${b};\nprintf("%d", x / y);`, a: String(v), e: [`Integer division truncates: ${a * 10}/${b} = ${v}.`], w: [((a * 10) / b).toFixed(2), String(v + 1), String((a * 10) % b)] }; },
      () => { return { q: `x = [${a}, ${b}, ${n}]\nx.append(${a + b})\nprint(len(x), x[-1])`, a: `4 ${a + b}`, e: ['append adds one item at the end; x[-1] is the last item.'], w: [`3 ${n}`, `4 ${a}`, `5 ${a + b}`] }; },
      () => { return { q: `s = "${['banking', 'railway', 'physics', 'student'][n % 4]}"\nprint(s[1:4])`, a: ['banking', 'railway', 'physics', 'student'][n % 4].slice(1, 4), e: ['Slicing s[1:4] takes indices 1, 2, 3 (end excluded).'], w: [['banking', 'railway', 'physics', 'student'][n % 4].slice(0, 4), ['banking', 'railway', 'physics', 'student'][n % 4].slice(1, 5), ['banking', 'railway', 'physics', 'student'][n % 4].slice(0, 3)] }; },
      () => { return { q: `int x = ${a};\nif (x = 0) printf("zero");\nelse printf("nonzero");`, a: 'nonzero', e: ['x = 0 is an assignment, not a comparison; its value 0 is false → else branch.'], w: ['zero', 'Compilation error', 'Runtime error'] }; },
    ];
    const c = pick(r, d === 1 ? cases.slice(0, 3) : cases)();
    return mcq(r, D('Programming (C/Java/Python)', 'Output prediction', d, `What is the output?\n\n${c.q}`, c.e), c.a, c.w);
  } },
  { subject: S, topic: 'Computer Networks', sub: 'Subnetting', gen: (r, d) => {
    const pre = ri(r, d === 1 ? 24 : 20, 30); const hosts = 2 ** (32 - pre) - 2;
    if (d >= 2 && pick(r, [0, 1])) { const mask = Array.from({ length: 4 }, (_, i) => { const bits = Math.max(0, Math.min(8, pre - 8 * i)); return 256 - 2 ** (8 - bits); }).join('.'); return mcq(r, D('Computer Networks', 'Subnetting', d, `What is the subnet mask for a /${pre} network?`, [`/${pre} = ${pre} ones followed by ${32 - pre} zeros → ${mask}.`]), mask, [Array.from({ length: 4 }, (_, i) => { const bits = Math.max(0, Math.min(8, pre + 1 - 8 * i)); return 256 - 2 ** (8 - bits); }).join('.'), Array.from({ length: 4 }, (_, i) => { const bits = Math.max(0, Math.min(8, pre - 1 - 8 * i)); return 256 - 2 ** (8 - bits); }).join('.'), '255.255.255.0'].filter((x) => x !== mask)); }
    return num(r, D('Computer Networks', 'Subnetting', d, `How many usable host addresses are in a /${pre} IPv4 subnet?`, [`Host bits = 32 − ${pre} = ${32 - pre}.`, `Usable = 2^${32 - pre} − 2 = ${hosts} (network and broadcast excluded).`], { expr: `Math.pow(2,32-${pre})-2`, trap: 'Forgetting to subtract 2.' }), hosts, [hosts + 2, hosts / 2], String, 2);
  } },
  { subject: S, topic: 'Operating Systems', sub: 'CPU scheduling', gen: (r, d) => {
    const bt = Array.from({ length: d === 1 ? 3 : 4 }, () => ri(r, 1, 10)); const algo = pick(r, d === 1 ? ['FCFS'] : ['FCFS', 'SJF']); const order = algo === 'SJF' ? bt.slice().sort((a, b) => a - b) : bt; let t = 0, w = 0; for (const b of order) { w += t; t += b; } const avg = w / bt.length;
    return num(r, D('Operating Systems', 'CPU scheduling', d, `Processes arrive at time 0 with burst times ${bt.join(', ')} ms (in that order). Using ${algo === 'SJF' ? 'non-preemptive SJF' : 'FCFS'}, find the average waiting time.`, [`Order: ${order.join(' → ')}.`, `Waiting times: ${order.map((_, i) => order.slice(0, i).reduce((a, b) => a + b, 0)).join(', ')}.`, `Average = ${w}/${bt.length} = ${+avg.toFixed(2)} ms.`], { expr: `${w}/${bt.length}`, tip: 'SJF gives the minimum average waiting time when all arrive together.' }), avg, [t / bt.length, avg + 1], (x) => `${+x.toFixed(2)} ms`, 1);
  } },
  { subject: S, topic: 'DBMS & SQL', sub: 'Keys & joins counting', gen: (r, d) => {
    const m = ri(r, 2, 9), n = ri(r, 2, 9); const k = pick(r, ['cross', 'attrs']);
    if (k === 'cross') return num(r, D('DBMS & SQL', 'Keys & joins counting', d, `Table A has ${m} rows and table B has ${n} rows. How many rows does SELECT * FROM A, B (cross join) return?`, [`Cartesian product: ${m} × ${n} = ${m * n}.`], { expr: `${m}*${n}` }), m * n, [m + n, Math.max(m, n)], String, 1);
    const a = ri(r, 2, 6); return num(r, D('DBMS & SQL', 'Keys & joins counting', d, `A relation has ${a} attributes. How many super keys does it have if one particular attribute alone is a candidate key and the only one?`, [`Any set containing that key is a super key: 2^(${a} − 1) = ${2 ** (a - 1)}.`], { expr: `Math.pow(2,${a}-1)` }), 2 ** (a - 1), [2 ** a, a, 2 ** a - 1], String, 1);
  } },
];

// Verifies every generator and curated item: structure, no NaN/undefined, unique options,
// and for generators that declare `expr`, that an independent evaluation matches the keyed answer.
import { ALL_GENS, ALL_SETS, drawQuestions, topicTree, stats } from '../src/p/bank/index';
import { mulberry32 } from '../src/p/core';
import { EXAMS } from '../src/p/exams';

const seenK = new Set<string>();
let fails = 0, checked = 0, exprChecked = 0;
const bad = (msg: string) => { fails++; const k = msg.slice(0, 40); if (!seenK.has(k)) { seenK.add(k); console.log('FAIL', msg); } };
const firstNum = (s: string) => { const m = s.replace(/,/g, '').match(/[-−]?\d+(\.\d+)?/); return m ? parseFloat(m[0].replace('−', '-')) : NaN; };
for (const g of ALL_GENS) {
  for (const d of [1, 2, 3] as const) {
    for (let i = 0; i < 150; i++) {
      const r = mulberry32(i * 7919 + d * 31 + g.topic.length);
      let q; try { q = g.gen(r, d); } catch (e) { bad(`${g.subject}/${g.sub} d${d} threw ${(e as Error).message}`); break; }
      checked++;
      const txt = [q.q, ...q.opts, ...q.exp].join(' ');
      if (/NaN|undefined|Infinity|\[object/.test(txt)) bad(`${g.sub} d${d}: bad text: ${q.q.slice(0, 80)} | ${q.opts.join(' / ')}`);
      if (q.ans < 0 || q.ans >= q.opts.length) bad(`${g.sub}: ans index ${q.ans}`);
      if (new Set(q.opts).size !== q.opts.length) bad(`${g.sub}: duplicate options ${q.opts.join(' / ')}`);
      if (q.opts.length < 4) bad(`${g.sub}: only ${q.opts.length} options`);
      if (q.expr) {
        let v: number; try { v = Function(`return (${q.expr.replace(/--/g, "- -")})`)(); } catch (e) { bad(`${g.sub}: expr error ${q.expr}`); continue; }
        const c = firstNum(q.opts[q.ans]); exprChecked++;
        if (!(Math.abs(v - c) <= 0.0051 + 1e-9 * Math.abs(v)) && !(Math.abs(v - c) <= 0.0006)) bad(`${g.sub} d${d}: expr ${q.expr} = ${v} but key "${q.opts[q.ans]}" | Q: ${q.q.slice(0, 90)}`);
        // no other option may equal the true value
        q.opts.forEach((o, k) => { if (k !== q.ans && /\d/.test(o) && Math.abs(firstNum(o) - v) < 1e-9 && o.replace(/[\d.\-−]/g, '') === q.opts[q.ans].replace(/[\d.\-−]/g, '')) bad(`${g.sub}: distractor equals answer ${o}`); });
      }
    }
  }
}
for (const s of ALL_SETS) for (const it of s.items) {
  checked++;
  const [q, o, e] = it;
  if (!q || !e || o.length < 4) bad(`curated ${s.topic}: malformed ${q?.slice(0, 50)}`);
  if (new Set(o).size !== o.length) bad(`curated dup opts: ${q.slice(0, 60)}`);
}
// paper building for every exam preset
for (const ex of EXAMS) {
  for (const level of ['Easy', 'Moderate', 'Hard'] as const) {
    if (ex.engine && level !== 'Moderate') continue;
    const used = new Set<string>(); let total = 0;
    for (const [si, sec] of ex.sections.entries()) {
      const qs = drawQuestions(sec.from, sec.count, { level, seed: 1234 + si * 101, used });
      total += qs.length;
      if (qs.length < sec.count) bad(`${ex.id} ${level} section ${sec.name}: got ${qs.length}/${sec.count}`);
    }
    void total;
  }
}
const st = stats();
console.log(`\nChecked ${checked} generated/curated items (${exprChecked} answers re-computed independently).`);
console.log(`Subjects ${st.subjects}, topics ${st.topics}, subtopics ${st.subs}, generators ${st.generators}, curated items ${st.curated}, exams ${EXAMS.length}.`);
console.log(Object.entries(topicTree()).map(([k, v]) => `${k}:${v.length}`).join('  '));
console.log(fails ? `\n${fails} FAILURES` : '\nALL CHECKS PASSED');
process.exit(fails ? 1 : 0);

// Verifies every generator and curated item: structure, no NaN/undefined, unique options,
// and for generators that declare `expr`, that an independent evaluation matches the keyed answer.
import { ALL_GENS, ALL_SETS, drawQuestions, topicTree, stats } from '../src/p/bank/index';
import { mulberry32 } from '../src/p/core';
import { EXAMS } from '../src/p/exams';
import { waysFor } from '../src/p/methods';
import { journeyFor, JOURNEYS, INTERVIEW } from '../src/p/journeys';
import type { Q } from '../src/p/core';

const seenK = new Set<string>();
let fails = 0, checked = 0, exprChecked = 0; let wayQs = 0, multiWay = 0, computedWays = 0; const genMulti = new Set<string>();
const bad = (msg: string) => { fails++; const k = msg.slice(0, 40); if (!seenK.has(k)) { seenK.add(k); console.log('FAIL', msg); } };
const firstNum = (s: string) => { const m = s.replace(/,/g, '').match(/[-−]?\d+(\.\d+)?/); return m ? parseFloat(m[0].replace('−', '-')) : NaN; };
for (const g of ALL_GENS) {
  for (const d of [1, 2, 3] as const) {
    for (let i = 0; i < 150; i++) {
      const r = mulberry32(i * 7919 + d * 31 + g.topic.length);
      let q; try { q = g.gen(r, d); } catch (e) { bad(`${g.subject}/${g.sub} d${d} threw ${(e as Error).message}`); break; }
      checked++;
      { const ws = waysFor(q as unknown as Q); wayQs++; if (ws.length >= 2) { multiWay++; genMulti.add(g.subject + '/' + g.sub); }
        if (ws.filter((w) => w.fastest).length !== (ws.length > 1 ? 1 : 0)) bad(`${g.sub}: fastest badge count wrong`);
        for (const w of ws) { if (w.steps.some((x) => !x || /NaN|undefined|Infinity/.test(x))) bad(`${g.sub}: bad method text in ${w.name}`); if (w.computed) { computedWays++; if (!w.steps[w.steps.length - 1].includes(`Answer: ${'ABCDE'[q.ans]}`)) bad(`${g.sub}: computed method ${w.name} points to wrong option`); } } }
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
// Exam-level papers: every exam builds in full, and generated/curated papers really carry a hard share.
{
  const { buildPaper } = await import('../src/p/paper');
  const { specFromExam } = await import('../src/p/launch');
  let d3 = 0, all = 0, built = 0;
  for (const ex of EXAMS) {
    const spec = specFromExam(ex, 'Exam-level');
    const p = buildPaper({ ...spec, seed: 9090 });
    const want = spec.sections.reduce((a: number, s: { count: number }) => a + s.count, 0);
    if (p.questions.length < want) bad(`${ex.id} Exam-level: built ${p.questions.length}/${want}`);
    const core = p.questions.filter((q) => ['quant', 'reasoning', 'maths', 'bankq', 'bankr'].includes(q.subject));
    all += core.length; d3 += core.filter((q) => q.d === 3).length;
    built++;
  }
  const share = all ? d3 / all : 0;
  if (share < 0.33) bad(`Exam-level quant/reasoning/maths hard share only ${(share * 100).toFixed(1)}%`);
  console.log(`exam-level: ${built} exams built, quant/reasoning/maths hard share ${(share * 100).toFixed(1)}% of ${all} questions`);
}
// ---------- platform features: exact rebuild, 5 options, difficulty mix, PYQ patterns, own-question parsing, calculator ----------
{
  const { buildPaper, padTo5, splitMix } = await import('../src/p/paper');
  const { specFromExam } = await import('../src/p/launch');
  const { PYQ_PATTERNS, examForPattern } = await import('../src/p/pyq');
  const { parseOwn } = await import('../src/p/myexams');
  const { evaluate } = await import('../src/p/ui/Calculator');
  const sig = (p: { questions: { id: string; q: string; opts: string[]; ans: number }[] }) => p.questions.map((q) => q.id + '|' + q.opts.join('/') + '|' + q.ans).join('\n');
  let rebuilt = 0;
  for (const ex of EXAMS) {
    for (const opts of [{ scale: 1 }, { scale: 0.25 }]) {
      const base = { ...specFromExam(ex, 'Moderate', opts), seed: 424242 + rebuilt };
      // challenger had a long "seen" history; the link carries only seenUsed
      const allSeen = buildPaper({ ...base, seed: 99 }).questions.map((q) => q.id).concat(['zzz', 'yyy']);
      const p1 = buildPaper({ ...base, seen: allSeen });
      const p2 = buildPaper({ ...(p1.meta!.spec as typeof base), seen: p1.meta!.seenUsed });
      if (sig(p1) !== sig(p2)) bad(`${ex.id} scale ${opts.scale}: challenge rebuild differs`);
      const p3 = buildPaper({ ...(p1.meta!.spec as typeof base), seen: p1.meta!.seenUsed });
      if (sig(p2) !== sig(p3)) bad(`${ex.id}: rebuild not deterministic`);
      if (ex.opts === 5) for (const q of p1.questions) { if (q.opts.length !== 5) bad(`${ex.id}: question has ${q.opts.length} options, exam needs 5`); if (new Set(q.opts.map((o) => o.toLowerCase())).size !== q.opts.length) bad(`${ex.id}: duplicate option after padding`); }
      rebuilt++;
    }
  }
  // padding keeps the key
  // smart numeric padTo5 synthesises a real 5th numeric distractor and preserves the key
  const tn = { id: 'tn', subject: 'quant', topic: 'x', sub: 'x', d: 2 as const, q: 'q', opts: ['20%', '25%', '30%', '35%'], ans: 1, exp: [] };
  const tn5 = padTo5(tn);
  if (tn5.opts.length !== 5 || tn5.opts[tn5.ans] !== '25%' || tn5.opts.includes('None of these') || new Set(tn5.opts).size !== 5) bad('padTo5 numeric 5th distractor failed');
  // answer-index balance & full-fill across 5 consecutive fresh mocks on high-traffic exams
  {
    const { keysOf } = await import('../src/p/seen');
    for (const id of ['ap-police-constable-pre', 'ssc-cgl-t2', 'ibps-po-mains', 'sbi-po-mains']) {
      const ex = EXAMS.find((e) => e.id === id)!;
      const want = ex.sections.reduce((a, s) => a + s.count, 0);
      const reg: string[] = [];
      for (let m = 1; m <= 5; m++) {
        const p = buildPaper({ ...specFromExam(ex, 'Exam-level'), seed: m * 104729 + 17, seen: [...reg], fresh: true });
        if (p.questions.length !== want) bad(`${id} fresh mock ${m}: got ${p.questions.length}/${want} Qs`);
        if (m === 1) {
          const curCounts = [0, 0, 0, 0, 0]; let curN = 0;
          for (const q of p.questions) if (q.src === 'bank') { curCounts[q.ans]++; curN++; }
          if (curN >= 40 && Math.max(...curCounts) / curN > 0.45) bad(`${id}: curated answer-index bias ${JSON.stringify(curCounts)}`);
        }
        p.questions.forEach((q) => keysOf(q).forEach((k) => reg.push(k)));
      }
    }
  }
  const t = { id: 't', subject: 'quant', topic: 'x', sub: 'x', d: 2 as const, q: 'q', opts: ['1', '2', '3', 'None of these'], ans: 3, exp: [] };
  const t5 = padTo5(t); if (t5.ans !== 3 || t5.opts[t5.ans] !== 'None of these' || t5.opts.length !== 5 || t5.opts[4] === 'None of these') bad('padTo5 broke a key');
  for (const n of [1, 7, 33, 100]) for (const m of [[30, 50, 20], [0, 0, 100], [1, 1, 1]] as [number, number, number][]) { const s = splitMix(n, m); if (s[0] + s[1] + s[2] !== n) bad(`splitMix ${n} ${m}`); }
  const mixed = buildPaper({ ...specFromExam(EXAMS.find((e) => e.id === 'ssc-cgl-t1')!, 'Moderate'), seed: 5, mix: [20, 30, 50] });
  if (mixed.questions.length !== 100) bad(`mix paper has ${mixed.questions.length} questions`);
  // PYQ patterns: counts and timings consistent
  let pats = 0;
  for (const [id, list] of Object.entries(PYQ_PATTERNS)) { const ex = EXAMS.find((e) => e.id === id); if (!ex) { bad('PYQ pattern for unknown exam ' + id); continue; }
    for (const p of list) { pats++; const pe = examForPattern(ex, p); const paper = buildPaper({ ...specFromExam(pe, 'Moderate'), seed: 77 }); const want = p.sections.reduce((a, s) => a + s.count, 0);
      if (paper.questions.length !== want) bad(`${id} ${p.year} pattern: ${paper.questions.length}/${want} questions`);
      if (p.sectional && p.sections.reduce((a, s) => a + (s.time || 0), 0) !== p.minutes) bad(`${id} ${p.year}: sectional minutes do not add up`); } }
  // own questions
  const csv = parseOwn('question,option_a,option_b,option_c,option_d,option_e,answer,explanation\n"What is 15% of 200?",20,25,30,35,,C,"15/100 × 200 = 30"\n"Bad row",a,,,,,Z,\n');
  if (csv.qs.length !== 1 || csv.qs[0].ans !== 2 || csv.qs[0].opts.length !== 4 || csv.errors.length !== 1) bad('CSV parse ' + JSON.stringify(csv));
  const txt = parseOwn('Q. 2 + 2 = ?\nA) 3\nB) 4\nC) 5\nD) 6\nAnswer: B\nExplanation: four\n\n1. Sky colour?\n(a) Blue\n(b) Green\nAns: A');
  if (txt.qs.length !== 2 || txt.qs[0].ans !== 1 || txt.qs[1].ans !== 0) bad('text parse ' + JSON.stringify(txt));
  for (const [e, v] of [['2+3*4', 14], ['(2+3)*4', 20], ['2^3^2', 512], ['sqrt(16)+10%', 4.1], ['sin(30)', 0.5], ['5!', 120], ['-3+5', 2], ['1/4', 0.25]] as [string, number][]) { const r = evaluate(e); if (Math.abs(r - v) > 1e-9) bad(`calc ${e} = ${r}, want ${v}`); }
  for (const e of ['2+', 'foo(2)', '(1', 'alert(1)']) { let threw = false; try { evaluate(e); } catch { threw = true; } if (!threw) bad('calc accepted ' + e); }
  console.log(`Rebuilt ${rebuilt} papers from challenge data (identical), ${pats} PYQ patterns, own-question parser and calculator checked.`);
}
const st = stats();
console.log(`\nChecked ${checked} generated/curated items (${exprChecked} answers re-computed independently).`);
console.log(`Subjects ${st.subjects}, topics ${st.topics}, subtopics ${st.subs}, generators ${st.generators}, curated items ${st.curated}, exams ${EXAMS.length}.`);
console.log(Object.entries(topicTree()).map(([k, v]) => `${k}:${v.length}`).join('  '));
{ // journeys: every exam has a journey; every referenced exam id exists; every journey has 2+ stages
  const ids = new Set(EXAMS.map((e) => e.id));
  for (const e of EXAMS) if (!journeyFor(e.id)) bad(`journey: no journey for exam ${e.id}`);
  for (const j of JOURNEYS) { if (j.stages.length < 2) bad(`journey ${j.id}: <2 stages`); for (const s of j.stages) { for (const x of s.exams || []) if (!ids.has(x)) bad(`journey ${j.id}: unknown exam ${x}`); if (s.preset && !INTERVIEW[s.preset]) bad(`journey ${j.id}: unknown preset`); } }
  console.log(`Journeys: ${JOURNEYS.length} journeys, ${JOURNEYS.reduce((a, j) => a + j.stages.length, 0)} stages, all ${EXAMS.length} exams mapped.`);
}
console.log(`Ways to solve: ${multiWay}/${wayQs} generated questions have 2+ methods; ${genMulti.size}/${ALL_GENS.length} generators give 2+ ways; ${computedWays} computed methods (topic methods, estimation, digit-sum, unit-digit) all point to the key.`);
console.log(fails ? `\n${fails} FAILURES` : '\nALL CHECKS PASSED');
process.exit(fails ? 1 : 0);

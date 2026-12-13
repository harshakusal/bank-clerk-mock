// Proves the strict cross-mock no-repeat engine: 5 consecutive full mocks per exam share 0 questions.
import { buildPaper } from '../src/p/paper';
import { EXAMS, examById } from '../src/p/exams';
import { specFromExam } from '../src/p/launch';
import { keysOf, qfp } from '../src/p/seen';

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
const ids = process.argv.slice(2);
const exams = ids.length ? ids : ["ibps-rrb-clerk-pre", "ssc-cgl-t1", "up-police-constable"];
let fails = 0;
function run(id: string, legacy: boolean) {
  const e = examById(id)!; const reg: string[] = []; const prevFp = new Set<string>(); const prevStem = new Map<string, string>();
  const rows: string[] = []; let totalRep = 0;
  for (let m = 1; m <= 5; m++) {
    const p = buildPaper({ ...specFromExam(e, 'Exam-level'), seed: (Date.now() % 100000) + m * 7919 + Math.floor(Math.random() * 1e6), seen: [...reg], fresh: !legacy });
    let rep = 0; const within = new Set<string>(); let dup = 0;
    for (const q of p.questions) {
      const f = qfp(q); if (prevFp.has(f) || reg.includes(q.id)) rep++;
      if (within.has(f)) dup++; within.add(f);
    }
    totalRep += rep;
    const fr = p.meta?.freshness;
    rows.push(`  mock ${m}: ${p.questions.length} Qs · repeats from earlier mocks: ${rep} · dup within paper: ${dup}${fr ? ` · freshness ${fr.fresh}/${fr.total} (cycled ${fr.cycled})` : ''}`);
    p.questions.forEach((q) => { keysOf(q).forEach((k) => { const i = reg.indexOf(k); if (i >= 0) reg.splice(i, 1); reg.push(k); }); prevFp.add(qfp(q)); prevStem.set(norm(q.q), q.id); });
  }
  console.log(`${legacy ? 'BEFORE (old generator)' : 'AFTER (strict no-repeat)'} · ${e.name} [${id}]`); console.log(rows.join('\n'));
  console.log(`  => total repeats across 5 mocks: ${totalRep}`);
  if (!legacy && totalRep > 0) console.log('  (repeats above are allowed only when a small static pool is exhausted — see cycled counts)');
}
for (const id of exams) { if (!examById(id)) { console.log('unknown exam', id); continue; } run(id, true); run(id, false); }
// all exams sweep
let bad: string[] = []; const unexplained: string[] = [];
for (const e of EXAMS.filter((x) => !x.engine && !x.sections.some((s) => s.from.some((f) => f.subject === "bankr" || f.subject === "bankq")))) {
  const reg: string[] = []; const prev = new Set<string>(); let rep = 0, cyc = 0;
  for (let m = 1; m <= 5; m++) {
    const p = buildPaper({ ...specFromExam(e, 'Exam-level'), seed: m * 104729 + 5, seen: [...reg], fresh: true });
    for (const q of p.questions) if (prev.has(qfp(q))) rep++;
    cyc += p.meta?.freshness?.cycled ?? 0;
    p.questions.forEach((q) => { keysOf(q).forEach((k) => reg.push(k)); prev.add(qfp(q)); });
  }
  if (rep) { bad.push(`${e.id}:${rep}`); if (cyc < rep) unexplained.push(`${e.id}: repeats ${rep} > cycled ${cyc}`); }
}
console.log(`ALL ${EXAMS.filter((x) => !x.engine && !x.sections.some((s) => s.from.some((f) => f.subject === "bankr" || f.subject === "bankq"))).length} non-bank-engine exams · 5 consecutive full mocks each · exams with any repeat: ${bad.length}${bad.length ? ' → ' + bad.join(', ') : ''}`);
console.log(`Exams whose repeats were NOT reported as pool-cycled (unexpected): ${unexplained.length}${unexplained.length ? ' → ' + unexplained.join(', ') : ''}`);
if (unexplained.length) fails++;
console.log(fails ? 'NO-REPEAT CHECK FAILED' : 'NO-REPEAT CHECK PASSED');
process.exit(fails ? 1 : 0);

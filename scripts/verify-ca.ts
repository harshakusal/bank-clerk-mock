// Verifies the Current Affairs suite: item structure, static-GK links, one-liners, and mock-paper integration with the no-repeat engine.
import { CA, CA_CATS } from '../src/p/data/currentAffairs';
import { drawQuestions } from '../src/p/bank/index';
import { CUR_CA } from '../src/p/bank/cur-affairs';
import { EXAMS } from '../src/p/exams';
import { qfp } from '../src/p/seen';
let fails = 0; const bad = (m: string) => { fails++; console.log('FAIL', m); };
const ids = new Set<string>();
for (const c of CA) {
  if (ids.has(c.id)) bad('dup id ' + c.id); ids.add(c.id);
  if (!CA_CATS.includes(c.cat)) bad(c.id + ' bad cat');
  if (!c.one || !c.one.includes('**') || c.one.split('**').length % 2 === 0) bad(c.id + ' one-liner needs balanced **bold**');
  if (!c.staticLink?.anchor || !(c.staticLink.facts.length >= 2 && c.staticLink.facts.length <= 3) || c.staticLink.facts.some((f) => f.length < 15)) bad(c.id + ' staticLink needs anchor + 2-3 facts');
  if (c.q.o.length !== 4 || new Set(c.q.o).size !== 4 || c.q.a < 0 || c.q.a > 3 || !c.q.e) bad(c.id + ' bad MCQ');
  if (c.facts.length !== 3 || !c.exams.length) bad(c.id + ' facts/exams');
}
const total = CUR_CA.reduce((a, s) => a + s.items.length, 0); if (total !== CA.length) bad('CUR_CA has ' + total + ' items, expected ' + CA.length);
for (const s of CUR_CA) for (const it of s.items) { if (new Set(it[1]).size !== it[1].length) bad('dup options in bank item ' + it[0]); }
const stems = new Set(CA.map((c) => c.q.q));
const targets = ['ibps-po-mains', 'ssc-cgl-t1', 'rrb-ntpc-cbt1', 'up-police-constable', 'upsc-cse-gs1'];
for (const id of targets) {
  const e = (EXAMS as any[]).find((x) => x.id === id); const sec = e.sections.find((s: any) => s.from.some((f: any) => f.subject === 'gk' || f.subject === 'banking'));
  const seen = new Set<string>(); const order = new Map<string, number>(); let k = 0; const perMock: number[] = []; let repeats = 0; const allSeen = new Set<string>();
  for (let m = 0; m < 4; m++) {
    const qs = drawQuestions(sec.from, sec.count, { level: 'Moderate', seed: 1000 + m, strict: true, seen, order, used: new Set() });
    perMock.push(qs.filter((q) => stems.has(q.q)).length);
    qs.forEach((q) => { const key = qfp(q); if (stems.has(q.q) && allSeen.has(key)) repeats++; if (stems.has(q.q)) allSeen.add(key); seen.add(q.id); seen.add(key); order.set(q.id, k); order.set(key, k++); });
  }
  console.log(id.padEnd(22), 'CA questions in 4 consecutive mocks:', perMock.join(', '), '· CA repeats across mocks:', repeats);
  if (perMock[0] < 1) bad(id + ' draws no CA question'); if (repeats) bad(id + ' repeated a CA question across mocks');
}
console.log(fails ? fails + ' FAILURES' : 'CURRENT AFFAIRS CHECKS PASSED (' + CA.length + ' items)');
process.exit(fails ? 1 : 0);

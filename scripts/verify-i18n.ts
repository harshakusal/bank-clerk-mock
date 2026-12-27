/**
 * Check the Telugu / Hindi question files (public/i18n/te.json, hi.json):
 *  - every key is the exact English text of a curated bank question,
 *  - the translated options line up with that question's options (same count, none empty, no duplicates),
 *  - the translated question is non-empty and written in the target script,
 *  - numbers in the English question survive in the translation.
 * Run: npx tsx scripts/verify-i18n.ts
 */
import { readFileSync, existsSync } from 'node:fs';
import { ALL_SETS } from '../src/p/bank';

const bank = new Map<string, { opts: string[]; subject: string }[]>();
for (const s of ALL_SETS) for (const it of s.items) bank.set(it[0], [...(bank.get(it[0]) ?? []), { opts: it[1], subject: s.subject }]);

let fails = 0; const fail = (m: string) => { fails++; console.log('FAIL ' + m); };
const digits = (s: string) => s.match(/\d+/g) ?? [];
for (const lang of ['te', 'hi'] as const) {
  const path = 'public/i18n/' + lang + '.json';
  if (!existsSync(path)) { fail(path + ' missing'); continue; }
  const data = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
  const script = lang === 'te' ? /[\u0C00-\u0C7F]/ : /[\u0900-\u097F]/;
  const other = lang === 'te' ? /[\u0900-\u097F]/ : /[\u0C00-\u0C7F]/;
  let n = 0; const subjects: Record<string, number> = {};
  for (const [en, v] of Object.entries(data)) {
    n++;
    const b = bank.get(en);
    if (!b) { fail(lang + ': not a bank question: ' + en.slice(0, 80)); continue; }
    if (!Array.isArray(v) || v.some((x) => typeof x !== 'string')) { fail(lang + ': bad entry: ' + en.slice(0, 80)); continue; }
    const [tq, ...opts] = v as string[];
    if (!b.some((x) => x.opts.length === opts.length)) fail(lang + ': option count ' + opts.length + ' vs bank ' + b.map((x) => x.opts.length).join('/') + ': ' + en.slice(0, 80));
    if (opts.some((o) => !o.trim())) fail(lang + ': empty option: ' + en.slice(0, 80));
    if (new Set(opts).size !== opts.length) fail(lang + ': duplicate translated options: ' + en.slice(0, 80));
    if (!tq.trim()) fail(lang + ': empty translation: ' + en.slice(0, 80));
    if (!script.test(tq)) fail(lang + ': question not in target script: ' + en.slice(0, 80));
    if (other.test(tq) || opts.some((o) => other.test(o))) fail(lang + ': wrong script mixed in: ' + en.slice(0, 80));
    const miss = digits(en).filter((d) => !(digits(tq) as string[]).includes(d));
    if (miss.length) fail(lang + ': numbers ' + miss.join(',') + ' missing in translation: ' + en.slice(0, 80));
    if (b.some((x) => JSON.stringify(x.opts) !== JSON.stringify(b[0].opts))) fail(lang + ': question text appears in the bank with different options, so option alignment is ambiguous: ' + en.slice(0, 80));
    if (b[0].subject === 'english') fail(lang + ': English-subject question translated: ' + en.slice(0, 80));
    subjects[b[0].subject] = (subjects[b[0].subject] ?? 0) + 1;
  }
  console.log(lang + ': ' + n + ' translations checked; by subject ' + JSON.stringify(subjects));
}
console.log(fails ? fails + ' problem(s)' : 'i18n check passed');
process.exit(fails ? 1 : 0);

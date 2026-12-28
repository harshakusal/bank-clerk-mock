/**
 * Check the Telugu / Hindi question files (public/i18n/te.json, hi.json):
 *  - every key is the exact English text of a curated bank question,
 *  - the translated options line up with that question's options (same count, none empty, no duplicates),
 *  - the translated question is non-empty and written in the target script,
 *  - numbers in the English question survive in the translation.
 * Run: npx tsx scripts/verify-i18n.ts
 */
import { readFileSync, existsSync } from 'node:fs';
import { ALL_GENS, ALL_SETS, rrbPaper } from '../src/p/bank';
import { mulberry32, type Q } from '../src/p/core';
import { GEN_TEMPLATES, genTrOf, trOption } from '../src/p/i18nGen';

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
// ---------- generated quant / reasoning translations (src/p/i18nGen.ts) ----------
// For every generated question a template matches, in both languages:
//  - numbers in the English question and options survive in the translation,
//  - option count is unchanged and each option is the translation of the English option at the same position (order kept),
//  - no untranslated English sentence is left (three or more English words in a row, ignoring codes and bracketed glosses).
{
  const SCRIPT = { te: /[\u0C00-\u0C7F]/, hi: /[\u0900-\u097F]/ } as const;
  const OTHER = { te: /[\u0900-\u097F]/, hi: /[\u0C00-\u0C7F]/ } as const;
  const englishRun = (s: string) => {
    const clean = s.replace(/\([^)]*\)/g, ' ').replace(/\b[A-Z]{2,}\b/g, ' '); // bracketed glosses like (HCF), (heads) and letter codes
    const m = /(?:\b[A-Za-z]{2,}\b[ \t,;:'’-]+){2,}\b[A-Za-z]{2,}\b/.exec(clean);
    return m ? m[0] : '';
  };
  const used = new Set<string>();
  const stat: Record<string, { matched: number; total: number }> = { te: { matched: 0, total: 0 }, hi: { matched: 0, total: 0 } };
  const seenQ = new Set<string>();
  for (const g of ALL_GENS) {
    if (!['quant', 'reasoning'].includes(g.subject)) continue;
    for (let s = 1; s <= 60; s++) for (const d of [1, 2, 3] as const) {
      let q: Q; try { q = g.gen(mulberry32(s * 7919 + d * 13), d); } catch { continue; }
      const key = q.q + '|' + q.opts.join('|'); if (seenQ.has(key)) continue; seenQ.add(key);
      const hit = GEN_TEMPLATES.find((t) => t.re.test(q.q));
      for (const lang of ['te', 'hi'] as const) {
        stat[lang].total++;
        const t = genTrOf(lang, q);
        if (!t) { if (hit && hit.tr(hit.re.exec(q.q)!, lang)) fail(lang + ': template ' + hit.id + ' matched but no translation: ' + q.q.slice(0, 80)); continue; }
        stat[lang].matched++; used.add(t.id);
        const tag = lang + ' [' + t.id + '] ';
        if (t.opts.length !== q.opts.length) fail(tag + 'option count ' + t.opts.length + ' vs ' + q.opts.length + ': ' + q.q.slice(0, 80));
        q.opts.forEach((o, i) => {
          if (t.opts[i] !== trOption(lang, o)) fail(tag + 'option ' + i + ' "' + t.opts[i] + '" is not the translation of "' + o + '" (order changed?): ' + q.q.slice(0, 60));
          const miss = digits(o).filter((x) => !(digits(t.opts[i] ?? '') as string[]).includes(x));
          if (miss.length) fail(tag + 'option numbers ' + miss.join(',') + ' missing: ' + o);
        });
        if (new Set(t.opts).size !== new Set(q.opts).size) fail(tag + 'translated options collide: ' + q.q.slice(0, 80));
        const miss = digits(q.q).filter((x) => !(digits(t.q) as string[]).includes(x));
        if (miss.length) fail(tag + 'numbers ' + miss.join(',') + ' missing in translation: ' + q.q.slice(0, 80));
        if (!t.q.trim()) fail(tag + 'empty translation: ' + q.q.slice(0, 80));
        if (/[a-z]{3,}/.test(q.q) && !SCRIPT[lang].test(t.q)) fail(tag + 'translation not in target script: ' + q.q.slice(0, 80));
        if (OTHER[lang].test(t.q) || t.opts.some((o) => OTHER[lang].test(o))) fail(tag + 'wrong script mixed in: ' + q.q.slice(0, 80));
        const left = englishRun(t.q) || t.opts.map(englishRun).find(Boolean);
        if (left) fail(tag + 'untranslated English left "' + left + '": ' + q.q.slice(0, 80));
      }
    }
  }
  for (const lang of ['te', 'hi'] as const) console.log(lang + ': generated quant/reasoning ' + stat[lang].matched + ' of ' + stat[lang].total + ' distinct questions translated (' + (stat[lang].matched / stat[lang].total * 100).toFixed(1) + '%)');
  const unused = GEN_TEMPLATES.filter((t) => t.subject !== 'bank' && !used.has(t.id)).map((t) => t.id);
  if (unused.length) console.log('templates never matched by a generated sample: ' + unused.join(', '));
}
// ---------- bank-pattern (IBPS) generated questions from the engine (src/gen/engine.ts) ----------
// Same checks as above for every bank-pattern question a template translates, plus coverage per topic.
{
  const SCRIPT = { te: /[\u0C00-\u0C7F]/, hi: /[\u0900-\u097F]/ } as const;
  const OTHER = { te: /[\u0900-\u097F]/, hi: /[\u0C00-\u0C7F]/ } as const;
  const englishRun = (s: string) => {
    const clean = s.replace(/\([^)]*\)/g, ' ').replace(/\b[A-Z]{2,}\b/g, ' ');
    const m = /(?:\b[A-Za-z]{2,}\b[ \t,;:'’-]+){2,}\b[A-Za-z]{2,}\b/.exec(clean);
    return m ? m[0] : '';
  };
  const used = new Set<string>();
  const byTopic: Record<string, { n: number; ok: number }> = {};
  const seenQ = new Set<string>();
  for (let s = 1; s <= 15; s++) for (const lv of ['Easy', 'Moderate', 'Hard'] as const) for (const q of rrbPaper(s, lv)) {
    const key = q.q + '|' + q.opts.join('|'); if (seenQ.has(key)) continue; seenQ.add(key);
    const tk = q.subject + ' / ' + q.topic; const e = (byTopic[tk] ||= { n: 0, ok: 0 }); e.n++;
    const hits = (['te', 'hi'] as const).map((lang) => genTrOf(lang, q));
    if (hits[0] && hits[1]) e.ok++;
    else if (hits[0] || hits[1]) fail('bank: translated in only one of Telugu / Hindi: ' + q.q.slice(0, 80));
    for (const lang of ['te', 'hi'] as const) {
      const t = genTrOf(lang, q); if (!t) continue;
      used.add(t.id);
      const tag = lang + ' [' + t.id + '] ';
      if (t.opts.length !== q.opts.length) fail(tag + 'option count ' + t.opts.length + ' vs ' + q.opts.length + ': ' + q.q.slice(0, 80));
      q.opts.forEach((o, i) => {
        if (t.opts[i] !== trOption(lang, o)) fail(tag + 'option ' + i + ' "' + t.opts[i] + '" is not the translation of "' + o + '" (order changed?): ' + q.q.slice(0, 60));
        const miss = digits(o).filter((x) => !(digits(t.opts[i] ?? '') as string[]).includes(x));
        if (miss.length) fail(tag + 'option numbers ' + miss.join(',') + ' missing: ' + o);
      });
      if (new Set(t.opts).size !== new Set(q.opts).size) fail(tag + 'translated options collide: ' + q.q.slice(0, 80));
      const miss = digits(q.q).filter((x) => !(digits(t.q) as string[]).includes(x));
      if (miss.length) fail(tag + 'numbers ' + miss.join(',') + ' missing in translation: ' + q.q.slice(0, 80));
      if (!t.q.trim()) fail(tag + 'empty translation: ' + q.q.slice(0, 80));
      if (/[a-z]{3,}/.test(q.q) && !SCRIPT[lang].test(t.q)) fail(tag + 'translation not in target script: ' + q.q.slice(0, 80));
      if (OTHER[lang].test(t.q) || t.opts.some((o) => OTHER[lang].test(o))) fail(tag + 'wrong script mixed in: ' + q.q.slice(0, 80));
      const left = englishRun(t.q) || t.opts.map(englishRun).find(Boolean);
      if (left) fail(tag + 'untranslated English left "' + left + '": ' + q.q.slice(0, 80));
    }
  }
  let tn = 0, tok = 0;
  for (const [k, e] of Object.entries(byTopic).sort()) { tn += e.n; tok += e.ok; console.log('bank-pattern ' + k + ': ' + e.ok + ' of ' + e.n + ' distinct questions translated (' + (e.ok / e.n * 100).toFixed(1) + '%)'); }
  console.log('bank-pattern total: ' + tok + ' of ' + tn + ' distinct questions translated (' + (tok / tn * 100).toFixed(1) + '%)');
  const bankUnused = GEN_TEMPLATES.filter((t) => t.subject === 'bank' && !used.has(t.id)).map((t) => t.id);
  if (bankUnused.length) fail('bank-pattern templates never matched: ' + bankUnused.join(', '));
}
console.log(fails ? fails + ' problem(s)' : 'i18n check passed');
process.exit(fails ? 1 : 0);

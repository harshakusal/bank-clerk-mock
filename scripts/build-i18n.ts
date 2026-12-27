/**
 * Build the lazy-loaded Telugu / Hindi question files from the translation batches.
 *   npx tsx scripts/build-i18n.ts [translationsDir]
 * Reads <dir>/te-0*.json, <dir>/hi-0*.json and <dir>/core/te-0*.json, <dir>/core/hi-0*.json
 * (items: { en, q, opts } with opts in the curated item's option order) and writes
 * public/i18n/te.json and public/i18n/hi.json:
 *   { "<exact English question>": ["<translated question>", "<translated opt 1>", ...] }
 * The translated options stay in the curated order; the app maps them by English option text.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const dir = resolve(process.argv[2] || '/workspace/prepnova-i18n');
type Item = { en: string; q: string; opts: string[] };
const read = (d: string, lang: string): Item[] => !existsSync(d) ? [] : readdirSync(d).filter((f) => new RegExp('^' + lang + '-0\\d+\\.json$').test(f)).sort()
  .flatMap((f) => (JSON.parse(readFileSync(resolve(d, f), 'utf8')) as Item[]).map((x) => ({ ...x, file: f }) as Item));

mkdirSync(resolve('public/i18n'), { recursive: true });
for (const lang of ['te', 'hi']) {
  const items = [...read(dir, lang), ...read(resolve(dir, 'core'), lang)];
  const out: Record<string, string[]> = {};
  let dup = 0;
  for (const it of items) {
    if (out[it.en]) { dup++; console.warn(lang + ': duplicate translation skipped: ' + it.en.slice(0, 70)); continue; }
    out[it.en] = [it.q, ...it.opts];
  }
  const path = resolve('public/i18n', lang + '.json');
  writeFileSync(path, JSON.stringify(out));
  console.log(lang + ': ' + Object.keys(out).length + ' questions (' + items.length + ' items, ' + dup + ' duplicates) -> ' + path + ' ' + readFileSync(path).length + ' bytes');
}

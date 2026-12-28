/**
 * Telugu / Hindi versions of curated questions.
 * The translations live in public/i18n/<lang>.json (built by scripts/build-i18n.ts) and are fetched only when
 * that language is needed, so they never enter the JS bundle. Keyed by the exact English question text; each
 * translated option is matched to its English option through the curated item's option order, so shuffled
 * (and 5th-option padded) papers still line up. The existing AP Police Telugu (bank/ap-police-te.ts) is kept
 * and takes precedence for Telugu.
 */
import { useEffect, useState } from 'react';
import { ALL_GENS, ALL_SETS, finalizeId, type Filter } from './bank';
import { mulberry32, shuffle, type Q } from './core';
import { hasTelugu, teluguOf } from './bank/ap-police-te';
import type { Exam } from './exams';
import { scopedExamFilters } from './paper';
import { genericStateFilters } from './stateGk';
import { getState } from './states';

export type TrLang = 'te' | 'hi';
export const TR_LANGS: TrLang[] = ['te', 'hi'];
export const LANG_NAME: Record<TrLang, string> = { te: 'తెలుగు', hi: 'हिन्दी' };
/** Shown when the chosen language has no translation for a question (question stays in English). */
export const FALLBACK_NOTE: Record<TrLang, string> = {
  te: 'తెలుగు అనువాదం అందుబాటులో లేదు — ఈ ప్రశ్న ఇంగ్లీషులో చూపబడుతోంది · Telugu translation not available for this question — showing English.',
  hi: 'हिन्दी अनुवाद उपलब्ध नहीं है — यह प्रश्न अंग्रेज़ी में दिखाया जा रहा है · Hindi translation not available for this question — showing English.',
};
/** Options the paper builder may add as a 5th option. */
const PAD: Record<TrLang, Record<string, string>> = {
  te: { 'None of these': 'పైవేవీ కావు', 'All of the above': 'పైవన్నీ', 'Cannot be determined': 'నిర్ధారించలేము', 'No improvement': 'మెరుగుదల లేదు' },
  hi: { 'None of these': 'इनमें से कोई नहीं', 'All of the above': 'उपर्युक्त सभी', 'Cannot be determined': 'निर्धारित नहीं किया जा सकता', 'No improvement': 'कोई सुधार नहीं' },
};

type Raw = Record<string, string[]>; // english question -> [translated question, translated options in curated order]
interface Entry { q: string; map: Record<string, string> }
const DATA: Partial<Record<TrLang, Map<string, Entry>>> = {};
const PENDING: Partial<Record<TrLang, Promise<void>>> = {};

/** Curated option order per English question (first occurrence wins). */
let CURATED: Map<string, string[]> | null = null;
function curatedOpts(): Map<string, string[]> {
  if (CURATED) return CURATED;
  const m = new Map<string, string[]>();
  for (const s of ALL_SETS) for (const it of s.items) if (!m.has(it[0])) m.set(it[0], it[1]);
  return (CURATED = m);
}

function index(lang: TrLang, raw: Raw): Map<string, Entry> {
  const m = new Map<string, Entry>(); const orig = curatedOpts();
  for (const [en, arr] of Object.entries(raw)) {
    const opts = orig.get(en); if (!opts || !Array.isArray(arr) || !arr[0]) continue;
    const map: Record<string, string> = {};
    opts.forEach((o, k) => { if (arr[k + 1]) map[o] = arr[k + 1]; });
    m.set(en, { q: arr[0], map });
  }
  return m;
}

/** Fetch (once) the translation file of a language. Resolves even if the fetch fails (then nothing is translated). */
// Generated quant / reasoning translations (template code in i18nGen.ts) are a separate lazy chunk, fetched with the first language.
type GenTrFn = typeof import('./i18nGen')['genTrOf'];
let GEN: GenTrFn | null = null;
let GEN_DONE = false;
let GEN_P: Promise<void> | null = null;
function loadGen(): Promise<void> {
  if (GEN_DONE) return Promise.resolve();
  if (GEN_P) return GEN_P;
  GEN_P = import('./i18nGen').then((m) => { GEN = m.genTrOf; }).catch(() => {}).then(() => { GEN_DONE = true; GEN_P = null; dispatchEvent(new Event('pn-i18n')); });
  return GEN_P;
}

export function loadLang(lang: TrLang): Promise<void> {
  const gen = loadGen();
  if (DATA[lang]) return gen;
  if (PENDING[lang]) return PENDING[lang]!;
  const url = new URL('i18n/' + lang + '.json', new URL(import.meta.env.BASE_URL || './', location.href)).href;
  const json = fetch(url).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((raw: Raw) => { DATA[lang] = index(lang, raw || {}); });
  const p = Promise.all([json, gen]).then(() => { delete PENDING[lang]; dispatchEvent(new Event('pn-i18n')); });
  PENDING[lang] = p; return p;
}
/** True once the language file and the generated-question translations have both been fetched (or failed). */
export const langLoaded = (lang: TrLang) => !!DATA[lang] && GEN_DONE;

type GenQ = Pick<Q, 'q'> & Partial<Pick<Q, 'opts' | 'subject' | 'passage'>>;
function genTr(lang: TrLang, q: GenQ): { q: string; opts: string[] } | null {
  if (!GEN) return null;
  const t = GEN(lang, { q: q.q, opts: q.opts ?? [], subject: q.subject, passage: q.passage });
  return t ? { q: t.q, opts: t.opts } : null;
}

/** Re-renders the component whenever a translation file finishes loading. */
export function useI18nVersion(): number {
  const [v, setV] = useState(0);
  useEffect(() => { const f = () => setV((x) => x + 1); addEventListener('pn-i18n', f); if (TR_LANGS.some(langLoaded)) f(); return () => removeEventListener('pn-i18n', f); }, []);
  return v;
}
/** Loads the given languages (default both) and re-renders when they arrive. */
export function useTranslations(langs: TrLang[] = TR_LANGS): number {
  const v = useI18nVersion();
  useEffect(() => { langs.forEach((l) => { if (!langLoaded(l)) void loadLang(l); }); }, []); // eslint-disable-line
  return v;
}

export function hasTr(lang: TrLang, q: GenQ): boolean {
  if (lang === 'te' && hasTelugu(q)) return true;
  if (DATA[lang]?.has(q.q)) return true;
  return !!genTr(lang, q);
}
/** Translated question and options aligned to the displayed (shuffled) English option order; null if none. */
export function trOf(lang: TrLang, q: Pick<Q, 'q' | 'opts'> & Partial<Pick<Q, 'subject' | 'passage'>>): { q: string; opts: string[] } | null {
  if (lang === 'te') { const t = teluguOf(q); if (t) return t; }
  const e = DATA[lang]?.get(q.q);
  // Curated translations win; otherwise try the generated quant / reasoning templates. Both keep the displayed option order.
  if (!e) return genTr(lang, q);
  return { q: e.q, opts: q.opts.map((o) => e.map[o] ?? PAD[lang][o] ?? o) };
}

// ---------- medium practice ----------
export const MEDIUM_MIN = 20;
export const MEDIUM_MAX = 50;

/**
 * State scoping for medium practice, which picks questions directly (buildPaper only scopes filters it builds itself).
 * Uses the same rules as buildPaper (scopedExamFilters) and, for generic state-level mocks, the chosen state (genericStateFilters).
 */
function scopeSections(e: Exam): Filter[][] {
  return scopedExamFilters(e.id, e.sections).map((fs) => genericStateFilters(e.id, fs));
}
const matches = (s: { subject: string; topic: string; sub: string }, f: Filter) => s.subject === f.subject && (!f.topics?.length || f.topics.includes(s.topic)) && (!f.subs?.length || f.subs.includes(s.sub)) && (!f.excludeTopics?.length || !f.excludeTopics.includes(s.topic));
const letterOpts = (o: string[]) => o.every((x) => /^[A-E]$/.test(x));

/** Bank-pattern sections (bankq / bankr) are quant / reasoning sections too; map them to the main generators. */
const GEN_SUBJECT: Record<string, string> = { quant: 'quant', bankq: 'quant', reasoning: 'reasoning', bankr: 'reasoning' };
const GEN_POOL = new Map<string, Q[]>();

/**
 * Generated quant / reasoning questions that translate into `lang`, drawn only from generators the exam's (state-scoped)
 * quant / reasoning sections can use. Questions without a template translation are left out, so every question shows in `lang`.
 */
function generatedMedium(e: Exam, lang: TrLang, scoped: Filter[][]): Q[] {
  if (!GEN) return [];
  const key = e.id + '|' + lang + '|' + (getState() ?? '');
  const hit = GEN_POOL.get(key); if (hit) return hit;
  const filters = scoped.flat().filter((f) => GEN_SUBJECT[f.subject]).map((f) => ({ ...f, subject: GEN_SUBJECT[f.subject] }));
  const out: Q[] = [];
  if (filters.length) {
    const seen = new Set<string>();
    for (const g of ALL_GENS) {
      if (!filters.some((f) => matches(g, f))) continue;
      let kept = 0;
      for (let s = 1; s <= 12 && kept < 4; s++) for (const d of [1, 2, 3] as const) {
        if (kept >= 4) break;
        let q: Q; try { q = g.gen(mulberry32((s * 7919 + d * 104729 + e.id.length * 31) >>> 0), d); } catch { continue; }
        if (q.sub !== g.sub) q = { ...q, sub: g.sub };
        if (q.ans < 0 || q.opts.length < 2 || seen.has(q.q) || !filters.some((f) => matches(q, f))) continue;
        const t = GEN(lang, q); if (!t || t.opts.length !== q.opts.length) continue;
        seen.add(q.q); kept++;
        out.push(finalizeId({ ...q, id: '' }));
      }
    }
  }
  GEN_POOL.set(key, out); return out;
}

/** Every curated question with a translation in `lang`, plus translatable generated quant / reasoning questions, that one of the exam's sections can draw (after the exam's state scoping). */
export function mediumPool(e: Exam, lang: TrLang): Q[] {
  const out: Q[] = []; const seen = new Set<string>();
  const scoped = scopeSections(e);
  const filters = scoped.flat();
  for (const set of ALL_SETS) {
    if (!filters.some((f) => matches(set, f))) continue;
    set.items.forEach((it, i) => {
      if (!hasTr(lang, { q: it[0] }) || seen.has(it[0])) return;
      seen.add(it[0]);
      const [text, opts, exp, d] = it; const correct = opts[0];
      const r = mulberry32((Date.now() + i * 7919 + Math.floor(Math.random() * 1e9)) >>> 0);
      let o = letterOpts(opts) ? opts.slice().sort() : shuffle(r, opts);
      const nImp = o.indexOf('No improvement'); if (nImp >= 0) o = o.filter((x) => x !== 'No improvement').concat('No improvement');
      out.push(finalizeId({ id: '', subject: set.subject, topic: set.topic, sub: set.sub, d: d ?? 2, q: text, opts: o, ans: o.indexOf(correct), exp: [exp], src: 'bank' }));
    });
  }
  for (const q of generatedMedium(e, lang, scoped)) if (!seen.has(q.q)) { seen.add(q.q); out.push(q); }
  return out;
}

/** Up to MEDIUM_MAX random questions from the pool, mixing the exam's sections in proportion to their sizes. */
export function mediumPick(e: Exam, lang: TrLang): Q[] {
  const pool = mediumPool(e, lang); const scoped = scopeSections(e); const r = mulberry32((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
  if (pool.length <= MEDIUM_MAX) return shuffle(r, pool);
  const picked: Q[] = []; const used = new Set<string>();
  const total = e.sections.reduce((a, s) => a + s.count, 0) || 1;
  e.sections.forEach((s) => {
    const fs = scoped[e.sections.indexOf(s)];
    const quota = Math.round((MEDIUM_MAX * s.count) / total);
    const mine = shuffle(r, pool.filter((q) => !used.has(q.id) && fs.some((f) => matches(q, f))));
    for (const q of mine.slice(0, quota)) { if (picked.length < MEDIUM_MAX) { picked.push(q); used.add(q.id); } }
  });
  for (const q of shuffle(r, pool)) { if (picked.length >= MEDIUM_MAX) break; if (!used.has(q.id)) { picked.push(q); used.add(q.id); } }
  return shuffle(r, picked);
}

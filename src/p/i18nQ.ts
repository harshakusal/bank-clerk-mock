/**
 * Telugu / Hindi versions of curated questions.
 * The translations live in public/i18n/<lang>.json (built by scripts/build-i18n.ts) and are fetched only when
 * that language is needed, so they never enter the JS bundle. Keyed by the exact English question text; each
 * translated option is matched to its English option through the curated item's option order, so shuffled
 * (and 5th-option padded) papers still line up. The existing AP Police Telugu (bank/ap-police-te.ts) is kept
 * and takes precedence for Telugu.
 */
import { useEffect, useState } from 'react';
import { ALL_SETS, finalizeId, type Filter } from './bank';
import { mulberry32, shuffle, type Q } from './core';
import { hasTelugu, teluguOf } from './bank/ap-police-te';
import type { Exam } from './exams';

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
export function loadLang(lang: TrLang): Promise<void> {
  if (DATA[lang]) return Promise.resolve();
  if (PENDING[lang]) return PENDING[lang]!;
  const url = new URL('i18n/' + lang + '.json', new URL(import.meta.env.BASE_URL || './', location.href)).href;
  const p = fetch(url).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((raw: Raw) => { DATA[lang] = index(lang, raw || {}); delete PENDING[lang]; dispatchEvent(new Event('pn-i18n')); });
  PENDING[lang] = p; return p;
}
export const langLoaded = (lang: TrLang) => !!DATA[lang];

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

export function hasTr(lang: TrLang, q: Pick<Q, 'q'>): boolean {
  if (lang === 'te' && hasTelugu(q)) return true;
  return !!DATA[lang]?.has(q.q);
}
/** Translated question and options aligned to the displayed (shuffled) English option order; null if none. */
export function trOf(lang: TrLang, q: Pick<Q, 'q' | 'opts'>): { q: string; opts: string[] } | null {
  if (lang === 'te') { const t = teluguOf(q); if (t) return t; }
  const e = DATA[lang]?.get(q.q); if (!e) return null;
  return { q: e.q, opts: q.opts.map((o) => e.map[o] ?? PAD[lang][o] ?? o) };
}

// ---------- medium practice ----------
export const MEDIUM_MIN = 20;
export const MEDIUM_MAX = 50;

/** GK topics that belong to states other than Andhra Pradesh / Telangana (same list as paper.ts). */
const OTHER_STATE_GK_TOPICS = ['Uttar Pradesh GK', 'Bihar GK', 'Rajasthan GK', 'Maharashtra GK'];
const APTS_CA_TOPIC = 'AP & TS Current Affairs';
const isApTsExam = (id?: string) => !!id && (/^(appsc-|tspsc-|ap-|ts-|ecet-|genco-transco-ae-|state-ae-)/.test(id) || ['police-ts-ap-pre', 'police-si-ts', 'eapcet-am'].includes(id));
/** Mirror of scopeStateGk in paper.ts (which only touches filters, not extra questions, so extra must be scoped here). */
function scope(examId: string, f: Filter): Filter {
  if (f.subject !== 'gk') return f;
  if (isApTsExam(examId)) {
    const g: Filter = { ...f, excludeTopics: Array.from(new Set([...(f.excludeTopics ?? []), ...OTHER_STATE_GK_TOPICS])) };
    if (g.topics?.length && g.topics.includes('Current Affairs') && !g.topics.includes(APTS_CA_TOPIC)) g.topics = [...g.topics, APTS_CA_TOPIC];
    return g;
  }
  if (f.topics?.includes(APTS_CA_TOPIC)) return f;
  return { ...f, excludeTopics: Array.from(new Set([...(f.excludeTopics ?? []), APTS_CA_TOPIC])) };
}
const matches = (s: { subject: string; topic: string; sub: string }, f: Filter) => s.subject === f.subject && (!f.topics?.length || f.topics.includes(s.topic)) && (!f.subs?.length || f.subs.includes(s.sub)) && (!f.excludeTopics?.length || !f.excludeTopics.includes(s.topic));
const letterOpts = (o: string[]) => o.every((x) => /^[A-E]$/.test(x));

/** Every curated question with a translation in `lang` that one of the exam's sections can draw (after the exam's state scoping). */
export function mediumPool(e: Exam, lang: TrLang): Q[] {
  const out: Q[] = []; const seen = new Set<string>();
  const filters = e.sections.flatMap((s) => s.from.map((f) => scope(e.id, f)));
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
  return out;
}

/** Up to MEDIUM_MAX random questions from the pool, mixing the exam's sections in proportion to their sizes. */
export function mediumPick(e: Exam, lang: TrLang): Q[] {
  const pool = mediumPool(e, lang); const r = mulberry32((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
  if (pool.length <= MEDIUM_MAX) return shuffle(r, pool);
  const picked: Q[] = []; const used = new Set<string>();
  const total = e.sections.reduce((a, s) => a + s.count, 0) || 1;
  e.sections.forEach((s) => {
    const fs = s.from.map((f) => scope(e.id, f));
    const quota = Math.round((MEDIUM_MAX * s.count) / total);
    const mine = shuffle(r, pool.filter((q) => !used.has(q.id) && fs.some((f) => matches(q, f))));
    for (const q of mine.slice(0, quota)) { if (picked.length < MEDIUM_MAX) { picked.push(q); used.add(q.id); } }
  });
  for (const q of shuffle(r, pool)) { if (picked.length >= MEDIUM_MAX) break; if (!used.has(q.id)) { picked.push(q); used.add(q.id); } }
  return shuffle(r, picked);
}

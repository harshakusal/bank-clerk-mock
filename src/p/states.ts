/**
 * State selector: maps exams to Indian states / UTs without touching the exam definitions in exams.ts.
 * A chosen state is remembered in localStorage ('lp.state'); '' or 'all' means "All India".
 */
import { useEffect, useState } from 'react';
import { EXAMS, type Exam } from './exams';

export interface StateInfo { id: string; name: string; ut?: boolean; gk?: string[] }
export const ALL_INDIA = 'all';

/** All 28 states and 8 union territories. gk = state-GK topics that exist in the question bank. */
export const STATES: StateInfo[] = [
  { id: 'ap', name: 'Andhra Pradesh', gk: ['Andhra Pradesh GK', 'Telangana & Andhra Pradesh'] },
  { id: 'ar', name: 'Arunachal Pradesh' },
  { id: 'as', name: 'Assam' },
  { id: 'br', name: 'Bihar', gk: ['Bihar GK'] },
  { id: 'cg', name: 'Chhattisgarh' },
  { id: 'ga', name: 'Goa' },
  { id: 'gj', name: 'Gujarat' },
  { id: 'hr', name: 'Haryana' },
  { id: 'hp', name: 'Himachal Pradesh' },
  { id: 'jh', name: 'Jharkhand' },
  { id: 'ka', name: 'Karnataka' },
  { id: 'kl', name: 'Kerala' },
  { id: 'mp', name: 'Madhya Pradesh' },
  { id: 'mh', name: 'Maharashtra', gk: ['Maharashtra GK'] },
  { id: 'mn', name: 'Manipur' },
  { id: 'ml', name: 'Meghalaya' },
  { id: 'mz', name: 'Mizoram' },
  { id: 'nl', name: 'Nagaland' },
  { id: 'od', name: 'Odisha' },
  { id: 'pb', name: 'Punjab' },
  { id: 'rj', name: 'Rajasthan', gk: ['Rajasthan GK'] },
  { id: 'sk', name: 'Sikkim' },
  { id: 'tn', name: 'Tamil Nadu' },
  { id: 'ts', name: 'Telangana', gk: ['Telangana & Andhra Pradesh'] },
  { id: 'tr', name: 'Tripura' },
  { id: 'up', name: 'Uttar Pradesh', gk: ['Uttar Pradesh GK'] },
  { id: 'uk', name: 'Uttarakhand' },
  { id: 'wb', name: 'West Bengal' },
  { id: 'an', name: 'Andaman & Nicobar Islands', ut: true },
  { id: 'ch', name: 'Chandigarh', ut: true },
  { id: 'dn', name: 'Dadra & Nagar Haveli and Daman & Diu', ut: true },
  { id: 'dl', name: 'Delhi (NCT)', ut: true },
  { id: 'jk', name: 'Jammu & Kashmir', ut: true },
  { id: 'la', name: 'Ladakh', ut: true },
  { id: 'ld', name: 'Lakshadweep', ut: true },
  { id: 'py', name: 'Puducherry', ut: true },
];
export const stateById = (id: string) => STATES.find((s) => s.id === id);
export const stateName = (id: string) => stateById(id)?.name ?? 'All India';

const AP_TS = ['ap', 'ts'];
/** Exams run by a particular state / UT. Anything not listed here and not generic is treated as national. */
const STATE_EXAMS: Record<string, string[]> = {
  'appsc-g1-pre': ['ap'], 'appsc-g2-pre': ['ap'], 'appsc-g4-p1': ['ap'],
  'ap-police-constable-pre': ['ap'], 'ap-police-constable-final': ['ap'], 'ap-eapcet-e': ['ap'], 'ap-polycet': ['ap'],
  'tspsc-g1-pre': ['ts'], 'tspsc-g2-p1': ['ts'], 'tspsc-g3-p1': ['ts'], 'tspsc-g4-p1': ['ts'], 'ts-eapcet-e': ['ts'], 'ts-polycet': ['ts'],
  'police-ts-ap-pre': AP_TS, 'police-si-ts': AP_TS, 'ts-tet-p1': AP_TS, 'eapcet-am': AP_TS,
  'state-ae-gs': AP_TS, 'genco-transco-ae-ce': AP_TS, 'genco-transco-ae-me': AP_TS, 'genco-transco-ae-ee': AP_TS,
  'ts-icet': AP_TS, 'ts-lawcet': AP_TS, 'ts-edcet': AP_TS,
  'tnpsc-g4': ['tn'],
  'up-police-constable': ['up'],
  'bihar-police-constable': ['br'],
  'rajasthan-police-constable': ['rj'],
  'maharashtra-police-bharti': ['mh'], 'mht-cet-pcm': ['mh'],
  'delhi-police-const': ['dl'], 'dsssb-prt': ['dl'],
};
for (const b of ['ce', 'me', 'ee']) STATE_EXAMS['state-ae-' + b] = AP_TS;
for (const b of ['ce', 'me', 'ee', 'ec', 'cs', 'ch']) STATE_EXAMS['ecet-' + b] = AP_TS;
for (const b of ['ce', 'me', 'ee', 'ec', 'cs']) STATE_EXAMS['pgecet-' + b] = AP_TS;

/** Generic state-level mocks (usable by every state). */
const GENERIC_STATE = new Set(['state-psc-generic', 'state-psc-g1-generic', 'state-psc-g2-generic', 'state-psc-g3-g4-generic', 'state-police-constable-generic', 'state-tet-generic', 'high-court-assistant', 'forest-officer-generic', 'state-je-ce', 'state-je-me', 'state-je-ee']);
/** Generic mocks where adding the chosen state's GK makes sense (they have a general-knowledge / general-studies part). */
export const GENERIC_GK_EXAMS = new Set(['state-psc-generic', 'state-psc-g1-generic', 'state-psc-g2-generic', 'state-psc-g3-g4-generic', 'state-police-constable-generic', 'high-court-assistant', 'forest-officer-generic', 'state-je-ce', 'state-je-me', 'state-je-ee']);

export type ExamScope = 'state' | 'generic' | 'national' | 'other';
export const examStates = (id: string): string[] => STATE_EXAMS[id] ?? [];
export const isGenericStateExam = (id: string) => GENERIC_STATE.has(id);

export function examScope(e: Pick<Exam, 'id'>, state: string): ExamScope {
  if (!state || state === ALL_INDIA) return 'national';
  const st = STATE_EXAMS[e.id];
  if (st) return st.includes(state) ? 'state' : 'other';
  if (GENERIC_STATE.has(e.id)) return 'generic';
  return 'national';
}
const RANK: Record<ExamScope, number> = { state: 0, generic: 1, national: 2, other: 3 };

/** Stable sort: chosen state's exams, then generic state-level mocks, then national exams, then other states' exams. */
export function sortForState<T extends Pick<Exam, 'id'>>(list: T[], state: string): T[] {
  if (!state || state === ALL_INDIA) return list;
  return list.map((e, i) => ({ e, i, r: RANK[examScope(e, state)] })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.e);
}
/**
 * Generic state-level mocks that may be featured in the "For <state>" section, most relevant first, with the kind of exam
 * each one stands for. A generic mock is skipped when the state already has its own exam of that kind; at most a handful
 * (FEATURED_GENERIC_MAX) are shown. The other generic mocks stay in their categories.
 */
const FEATURED_GENERIC: [string, 'psc' | 'police' | 'tet' | 'other'][] = [
  ['state-psc-generic', 'psc'], ['state-police-constable-generic', 'police'], ['state-tet-generic', 'tet'],
  ['state-psc-g2-generic', 'psc'], ['high-court-assistant', 'other'], ['forest-officer-generic', 'other'],
];
export const FEATURED_GENERIC_MAX = 4;
const kindOf = (e: Exam): 'psc' | 'police' | 'tet' | 'other' => (e.cat === 'State PSC' ? 'psc' : e.cat === 'Police' ? 'police' : /tet/i.test(e.id) ? 'tet' : 'other');

/** The chosen state's own exams plus at most a handful of the most relevant generic state-level mocks (for a "For <state>" section). */
export function stateExamsFor(state: string): Exam[] {
  if (!state || state === ALL_INDIA) return [];
  const own = EXAMS.filter((e) => examScope(e, state) === 'state');
  const ownKinds = new Set(own.map(kindOf));
  const featured = FEATURED_GENERIC.filter(([id, kind]) => EXAMS.some((e) => e.id === id) && (kind === 'other' || !ownKinds.has(kind)))
    .slice(0, FEATURED_GENERIC_MAX).map(([id]) => EXAMS.find((e) => e.id === id)!);
  return [...own, ...featured];
}

// ---------------- persistence ----------------
const KEY = 'lp.state';
const EVT = 'lp-state';
export function getState(): string {
  try { const v = localStorage.getItem(KEY) || ''; return v === ALL_INDIA || stateById(v) ? v : ''; } catch { return ''; }
}
export function setState(id: string) {
  try { if (!id) localStorage.removeItem(KEY); else localStorage.setItem(KEY, id); } catch { /* storage blocked */ }
  dispatchEvent(new Event(EVT));
}
/** Current state choice ('' = not chosen yet, 'all' = All India) and a setter; updates across components and tabs. */
export function useStateChoice(): [string, (id: string) => void] {
  const [s, setS] = useState(getState);
  useEffect(() => { const f = () => setS(getState()); addEventListener(EVT, f); addEventListener('storage', f); return () => { removeEventListener(EVT, f); removeEventListener('storage', f); }; }, []);
  return [s, setState];
}

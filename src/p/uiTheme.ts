// Maps every exam to the real-world exam interface it is written on, so the mock looks and feels like the actual test.
export type UiTheme = 'tcs-ion' | 'nta-cbt' | 'upsc-omr' | 'gate-cbt';
export interface ThemeInfo { id: UiTheme; badge: string; label: string; org: string; blurb: string }
export const THEMES: Record<UiTheme, ThemeInfo> = {
  'tcs-ion': { id: 'tcs-ion', badge: 'TCS iON CBT', label: 'TCS iON CBT', org: 'Computer Based Test', blurb: 'Blue TCS iON-style screen: section tabs, 5-state question palette, Mark for Review & Next, Clear Response, Save & Next.' },
  'nta-cbt': { id: 'nta-cbt', badge: 'NTA CBT', label: 'NTA CBT', org: 'National Testing Agency', blurb: 'NTA-style screen: navy and saffron header, candidate strip, Save & Next / Clear / Save & Mark for Review buttons and palette with status counters.' },
  'upsc-omr': { id: 'upsc-omr', badge: 'OMR Paper Mode', label: 'OMR Paper Mode', org: 'Pen & Paper Examination', blurb: 'Commission-style question booklet with a live OMR answer sheet — click a bubble and it fills, in sync with the question.' },
  'gate-cbt': { id: 'gate-cbt', badge: 'GATE CBT + Calc', label: 'GATE / IIM CBT', org: 'Computer Based Test', blurb: 'IIT / IIM-style CBT with a built-in virtual scientific calculator and scratchpad.' },
};
const OMR_IDS = /^(c10-|inter|c12-|ese-pre|state-ae-|genco-|clat-|ctet-|state-tet|forest-officer|upsc-|cds-|nda-)/;
const CBT_OVERRIDE = new Set(['afcat', 'agniveer-vayu-sci', 'agniveer-army-gd', 'delhi-police-const', 'rpf-constable', 'rpf-si']);
export function uiThemeOf(e: { id: string; cat: string }): UiTheme {
  const id = e.id;
  if (id.startsWith('gate-') || id === 'cat') return 'gate-cbt';
  if (/^(jee-|neet-ug|cuet-|ugc-net|csir-net|cmat)/.test(id)) return 'nta-cbt';
  if (CBT_OVERRIDE.has(id)) return 'tcs-ion';
  if (e.cat === 'State PSC' || e.cat === 'Police' || (e.cat === 'UPSC & Defence') || OMR_IDS.test(id)) return 'upsc-omr';
  return 'tcs-ion';
}
export const themeBadge = (e: { id: string; cat: string }): string => { const t = uiThemeOf(e); return t === 'gate-cbt' && e.id === 'cat' ? 'IIM CBT + Calc' : THEMES[t].badge; };

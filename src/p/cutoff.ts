// Estimated cutoff benchmarks for the result screen. These are practice benchmarks derived from
// recent reported cut-offs / qualifying marks; they are NOT official cut-offs (real cut-offs change every year).
import type { Summary } from './store';

export interface Benchmark { label: string; border: number; safe: number; note: string }
export type CutoffZone = 'safe' | 'borderline' | 'needs';

const Q = 'The 2026 SLPRB AP notification sets minimum qualifying marks of 40% (OC/EWS), 35% (BC) and 30% (SC/ST). Reported final written cut-offs for the 2022 cycle (SCT PC Civil) ranged about 138–155/200 for OC across units.';
const BENCH: { ids: string[]; b: Benchmark }[] = [
  { ids: ['ap-police-constable-pre'], b: { label: 'AP Police Constable — Preliminary Written Test', border: 0.40, safe: 0.60, note: Q } },
  { ids: ['ap-police-constable-final'], b: { label: 'AP Police Constable — Final Written Examination', border: 0.65, safe: 0.75, note: Q } },
  { ids: ['ibps-rrb-clerk-pre'], b: { label: 'IBPS RRB Clerk Prelims', border: 0.75, safe: 0.85, note: 'State-wise General/UR prelims cut-offs were mostly about 58–78 out of 80 in recent years (Telangana about 61–65/80 since 2022).' } },
  { ids: ['ibps-rrb-clerk-mains'], b: { label: 'IBPS RRB Clerk Mains', border: 0.55, safe: 0.68, note: 'Based on typical recent RRB Clerk mains cut-off ranges.' } },
  { ids: ['ibps-rrb-po-pre'], b: { label: 'IBPS RRB PO Prelims', border: 0.62, safe: 0.75, note: 'Based on typical recent state-wise RRB PO prelims cut-offs.' } },
  { ids: ['ibps-rrb-po-mains'], b: { label: 'IBPS RRB PO Mains', border: 0.50, safe: 0.62, note: 'Based on typical recent RRB PO mains cut-off ranges.' } },
  { ids: ['ibps-po-pre', 'ibps-so-it-pre'], b: { label: 'IBPS PO Prelims', border: 0.50, safe: 0.62, note: 'IBPS PO prelims General/UR cut-offs were about 48.5–54.25 out of 100 in 2023–2026.' } },
  { ids: ['sbi-po-pre'], b: { label: 'SBI PO Prelims', border: 0.55, safe: 0.68, note: 'Based on typical recent SBI PO prelims cut-offs.' } },
  { ids: ['ibps-clerk-pre', 'rbi-assistant-pre'], b: { label: 'IBPS Clerk Prelims', border: 0.70, safe: 0.82, note: 'Based on typical recent state-wise IBPS Clerk prelims cut-offs.' } },
  { ids: ['sbi-clerk-pre'], b: { label: 'SBI Clerk Prelims', border: 0.62, safe: 0.75, note: 'Based on typical recent state-wise SBI Clerk prelims cut-offs.' } },
  { ids: ['ibps-po-mains', 'sbi-po-mains', 'ibps-clerk-mains', 'sbi-clerk-mains', 'ibps-so-it-mains'], b: { label: 'Bank mains', border: 0.45, safe: 0.58, note: 'Based on typical recent bank mains cut-off ranges.' } },
  { ids: ['ssc-cgl-t1'], b: { label: 'SSC CGL Tier 1', border: 0.65, safe: 0.78, note: 'Based on typical recent SSC CGL Tier 1 cut-off ranges (out of 200).' } },
  { ids: ['ssc-cgl-t2'], b: { label: 'SSC CGL Tier 2', border: 0.55, safe: 0.68, note: 'Based on typical recent SSC CGL Tier 2 cut-off ranges.' } },
  { ids: ['ssc-chsl-t1'], b: { label: 'SSC CHSL Tier 1', border: 0.62, safe: 0.75, note: 'Based on typical recent SSC CHSL Tier 1 cut-off ranges (out of 200).' } },
  { ids: ['rrb-ntpc-cbt1', 'rrb-ntpc-cbt2'], b: { label: 'RRB NTPC', border: 0.55, safe: 0.72, note: 'RRB NTPC cut-offs vary widely by zone and post; this is a mid-range benchmark.' } },
];
const GENERIC: Benchmark = { label: 'General benchmark', border: 0.50, safe: 0.70, note: 'General percentage benchmark used when no exam-specific cut-off data is available.' };
const GATE: Benchmark = { label: 'GATE', border: 0.30, safe: 0.55, note: 'GATE qualifying marks are usually around 25–35 out of 100 (vary by paper and year); 55+ is a strong score for good institutes.' };

export function benchmarkFor(s: Pick<Summary, 'examId' | 'title' | 'key'>): Benchmark {
  const id = s.examId || (s.key?.startsWith('exam:') ? s.key.slice(5) : '');
  if (id.startsWith('gate-')) return GATE;
  for (const x of BENCH) if (x.ids.includes(id)) return x.b;
  const t = (s.title || '').toLowerCase();
  if (/ap (police )?constable/.test(t)) return /final/.test(t) ? BENCH[1].b : BENCH[0].b;
  if (/rrb clerk/.test(t)) return /mains/.test(t) ? BENCH[3].b : BENCH[2].b;
  if (/gate/.test(t)) return GATE;
  return GENERIC;
}

export interface CutoffResult { bench: Benchmark; zone: CutoffZone; zoneLabel: string; borderMark: number; safeMark: number; pct: number; detail: string }
const r2 = (n: number) => Math.round(n * 100) / 100;
const m = (n: number) => { const v = r2(Math.abs(n)); return v + ' mark' + (v === 1 ? '' : 's'); };

export function cutoffFor(s: Pick<Summary, 'examId' | 'title' | 'key' | 'score' | 'max'>): CutoffResult | null {
  if (!s.max || s.max <= 0) return null;
  const bench = benchmarkFor(s);
  const borderMark = r2(bench.border * s.max), safeMark = r2(bench.safe * s.max);
  const pct = Math.max(0, (s.score / s.max) * 100);
  let zone: CutoffZone, detail: string;
  if (s.score >= safeMark) { zone = 'safe'; detail = m(s.score - safeMark) + ' above the safe benchmark (' + safeMark + ')'; }
  else if (s.score >= borderMark) { zone = 'borderline'; detail = m(s.score - borderMark) + ' above the cutoff line (' + borderMark + ') · ' + m(safeMark - s.score) + ' short of safe (' + safeMark + ')'; }
  else { zone = 'needs'; detail = m(borderMark - s.score) + ' below the cutoff line (' + borderMark + ')'; }
  const zoneLabel = zone === 'safe' ? 'Safe Zone' : zone === 'borderline' ? 'Borderline' : 'Needs Work';
  return { bench, zone, zoneLabel, borderMark, safeMark, pct, detail };
}

/** Public URL of this PrepNova install (works on GitHub Pages and on getrighthire.in). */
export const prepnovaUrl = () => location.origin + location.pathname.replace(/index\.html$/, '');

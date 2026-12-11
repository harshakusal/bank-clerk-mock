import { useState } from 'react';
import { Stethoscope, Play, AlertTriangle, RotateCw, Crosshair } from 'lucide-react';
import { useApp } from '../ctx';
import type { Attempt, Paper } from '../store';
import { aiCoach, coachItems, prefLang, setPrefLang, type Coach, type Lang } from '../cloud';
import LangSwitch from './LangSwitch';
import { requireAccount } from './Gate';

const LABEL: Record<string, [string, string]> = { speed: ['Speed / rushing', 'b-warn'], careless: ['Careless slip', 'b-warn'], calculation_slip: ['Calculation slip', 'b-warn'], concept_gap: ['Concept gap', 'b-bad'], strategy: ['Test strategy', 'b-pri'] };
/** Post-mock AI mistake coach: diagnoses wrong & skipped questions from timing + answers, then builds a recovery drill. */
export default function MistakeCoach({ a }: { a: Attempt }) {
  const { startPaper } = useApp(); const [lang, setLang] = useState<Lang>(prefLang());
  const [c, setC] = useState<Coach | null>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const n = coachItems(a).length;
  if (!n) return null;
  async function run(l = lang) { setBusy(true); setErr(''); try { setC(await aiCoach(a, l)); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } }
  function drill() {
    if (!c?.drill.length) return; const qs = c.drill;
    const paper: Paper = { id: 'drill' + Date.now().toString(36), title: 'Recovery drill · ' + (c.focus_topics.slice(0, 2).join(', ') || a.paper.title).slice(0, 60), kind: 'practice', key: 'drill:' + a.paper.key, level: a.paper.level, sections: [{ name: 'Recovery drill', start: 0, end: qs.length, pos: 1, neg: 0 }], questions: qs, minutes: Math.max(5, Math.round(qs.length * 1.2)), sectional: false, practice: true, createdAt: new Date().toISOString(), meta: { aiNote: 'AI-generated recovery drill from your mistakes — verify answers that look wrong.' } };
    startPaper(paper);
  }
  return (
    <div className="card coach-card no-print">
      <div className="card-head wrap"><h3><Stethoscope size={18} color="var(--primary)" />AI Mistake Coach</h3><LangSwitch value={lang} onChange={(l) => { setLang(l); setPrefLang(l); if (c) void run(l); }} compact /></div>
      {!c && <>
        <p className="small muted">Looks at your {n} wrong and skipped question{n === 1 ? '' : 's'} together with the time you spent on each, finds the exact pattern (rushing, concept gap or calculation slip) and builds a short drill to fix it.</p>
        {err && <div className="note warn small mt8"><AlertTriangle size={16} /><div>{err}</div></div>}
        <button className="btn btn-primary mt12" disabled={busy} onClick={() => { if (requireAccount('The AI Mistake Coach')) void run(); }}>{busy ? <><div className="spinner" style={{ width: 16, height: 16, borderTopColor: '#fff' }} />Diagnosing…</> : <><Crosshair size={16} />Diagnose my mistakes</>}</button>
      </>}
      {c && <div className="stack" style={{ gap: 12 }}>
        <p className="coach-summary">{c.summary}</p>
        <div className="stack" style={{ gap: 8 }}>{c.patterns.map((p, i) => <div key={i} className="coach-pat"><span className={'badge ' + (LABEL[p.type]?.[1] || '')}>{LABEL[p.type]?.[0] || p.type}</span><div className="flex1 small"><b>{p.topic}</b>{p.evidence ? <span className="muted"> — {p.evidence}</span> : null}<div className="mt4">{p.fix}</div></div></div>)}</div>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn btn-primary" onClick={drill} disabled={!c.drill.length}><Play size={16} />Start Recovery Drill ({c.drill.length} Qs)</button>
          <button className="btn btn-ghost btn-sm" onClick={() => void run()} disabled={busy}><RotateCw size={14} />Refresh</button>
        </div>
        <div className="tiny muted">{c.cached ? 'Saved diagnosis · no AI use' : `AI helps today: ${c.quota.used}/${c.quota.limit}`}</div>
      </div>}
    </div>
  );
}

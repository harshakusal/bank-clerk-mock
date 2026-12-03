import { Lightbulb, AlertTriangle, ListChecks, Sparkles } from 'lucide-react';
import type { Q } from '../core';
import { DTable } from './kit';

export function QBody({ q, compact }: { q: Q; compact?: boolean }) {
  const side = !compact && (q.passage || q.table);
  const text = <div className="qtext">{q.q}</div>;
  if (!side) return <>{q.passage && <div className="passage mb8">{q.passageTitle && <b>{q.passageTitle}{'\n'}</b>}{q.passage}</div>}{q.table && <DTable t={q.table} />}{text}</>;
  return <div className="qsplit"><div className="passage">{q.passageTitle && <div className="bold mb8">{q.passageTitle}</div>}{q.passage}{q.table && <DTable t={q.table} />}</div><div>{text}</div></div>;
}
export function Solution({ q }: { q: Q }) {
  return (
    <div className="sol fade">
      <h4><ListChecks size={17} color="var(--primary)" />Solution {q.alt?.length ? <span className="badge b-pri">Method 1 · Standard</span> : null}</h4>
      {q.exp.length > 1 ? <ol>{q.exp.map((s, i) => <li key={i}>{s}</li>)}</ol> : <p>{q.exp[0]}</p>}
      {q.alt?.map((m, i) => <div key={i} className="method"><div className="bold small mb8" style={{ color: 'var(--primary-text)' }}>Method {i + 2} · {m.name}</div><ol style={{ margin: 0, paddingLeft: 18 }}>{m.steps.map((s, j) => <li key={j} className="small">{s}</li>)}</ol></div>)}
      {q.tip && <div className="note ok mt12 small"><Lightbulb size={16} /><div><b>Shortcut:</b> {q.tip}</div></div>}
      {q.trap && <div className="note warn mt8 small"><AlertTriangle size={16} /><div><b>Common trap:</b> {q.trap}</div></div>}
      {q.src === 'ai' && <div className="note mt8 small"><Sparkles size={16} /><div>AI-generated question — answers are checked for format but not independently verified. Report anything that looks wrong to yourself and cross-check.</div></div>}
    </div>
  );
}

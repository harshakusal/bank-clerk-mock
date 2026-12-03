import { Lightbulb, AlertTriangle, ListChecks, Sparkles } from 'lucide-react';
import type { Q } from '../core';
import { DTable } from './kit';
import Ways from './Ways';
import { waysFor } from '../methods';

export const solveHref = (q: Q) => location.pathname + '#/solve?q=' + encodeURIComponent((q.passage ? q.passage.slice(0, 600) + '\n' : '') + q.q + '\n' + q.opts.map((o, i) => `${'ABCDE'[i]}) ${o}`).join('\n')).slice(0, 1800);

export function QBody({ q, compact }: { q: Q; compact?: boolean }) {
  const side = !compact && (q.passage || q.table);
  const text = <div className="qtext">{q.q}</div>;
  if (!side) return <>{q.passage && <div className="passage mb8">{q.passageTitle && <b>{q.passageTitle}{'\n'}</b>}{q.passage}</div>}{q.table && <DTable t={q.table} />}{text}</>;
  return <div className="qsplit"><div className="passage">{q.passageTitle && <div className="bold mb8">{q.passageTitle}</div>}{q.passage}{q.table && <DTable t={q.table} />}</div><div>{text}</div></div>;
}
export function Solution({ q }: { q: Q }) {
  return (
    <div className="sol fade">
      <h4><ListChecks size={17} color="var(--primary)" />Solution · Answer {'ABCDE'[q.ans]}</h4>
      <Ways ways={waysFor(q)} aiHref={q.src === 'ai' ? undefined : solveHref(q)} />
      {q.tip && q.alt?.length ? <div className="note ok mt12 small"><Lightbulb size={16} /><div><b>Shortcut:</b> {q.tip}</div></div> : null}
      {q.trap && <div className="note warn mt8 small"><AlertTriangle size={16} /><div><b>Common trap:</b> {q.trap}</div></div>}
      {q.src === 'ai' && <div className="note mt8 small"><Sparkles size={16} /><div>AI-generated question — answers are checked for format but not independently verified. Report anything that looks wrong to yourself and cross-check.</div></div>}
    </div>
  );
}

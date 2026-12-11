import { useState } from 'react';
import { Lightbulb, AlertTriangle, ListChecks, Sparkles, GraduationCap } from 'lucide-react';
import TutorPanel from './TutorPanel';
import { requireAccount } from './Gate';
import type { Q } from '../core';
import { DTable } from './kit';
import Ways from './Ways';
import { waysFor } from '../methods';
import { askAI } from '../aictx';

export const solveHref = (q: Q) => location.pathname + '#/solve?q=' + encodeURIComponent((q.passage ? q.passage.slice(0, 600) + '\n' : '') + q.q + '\n' + q.opts.map((o, i) => `${'ABCDE'[i]}) ${o}`).join('\n')).slice(0, 1800);

export function QBody({ q, compact }: { q: Q; compact?: boolean }) {
  const side = !compact && (q.passage || q.table);
  const text = <div className="qtext">{q.q}</div>;
  if (!side) return <>{q.passage && <div className="passage mb8">{q.passageTitle && <b>{q.passageTitle}{'\n'}</b>}{q.passage}</div>}{q.table && <DTable t={q.table} />}{text}</>;
  return <div className="qsplit"><div className="passage">{q.passageTitle && <div className="bold mb8">{q.passageTitle}</div>}{q.passage}{q.table && <DTable t={q.table} />}</div><div>{text}</div></div>;
}
export function Solution({ q, user }: { q: Q; user?: number | null }) {
  const [tutor, setTutor] = useState(false);
  return (
    <div className="sol fade">
      <div className="row between wrap" style={{ gap: 8 }}><h4 style={{ margin: 0 }}><ListChecks size={17} color="var(--primary)" />Solution · Answer {'ABCDE'[q.ans]}</h4><div className="row wrap sol-actions" style={{ gap: 6 }}><button type="button" className="btn btn-sm btn-primary" aria-expanded={tutor} onClick={() => { if (!tutor && !requireAccount('The AI Tutor')) return; setTutor((t) => !t); }}><GraduationCap size={14} />AI Tutor · Shortcut / Steps</button><button type="button" className="btn btn-sm btn-soft ask-ai-q" onClick={() => askAI({ q, user })}><Sparkles size={14} />Ask AI about this</button></div></div>
      {tutor && <TutorPanel key={q.id} q={q} onClose={() => setTutor(false)} />}
      <Ways ways={waysFor(q)} aiHref={q.src === 'ai' ? undefined : solveHref(q)} />
      {q.tip && q.alt?.length ? <div className="note ok mt12 small"><Lightbulb size={16} /><div><b>Shortcut:</b> {q.tip}</div></div> : null}
      {q.trap && <div className="note warn mt8 small"><AlertTriangle size={16} /><div><b>Common trap:</b> {q.trap}</div></div>}
      {q.src === 'ai' && <div className="note mt8 small"><Sparkles size={16} /><div><b>AI-generated — verify.</b> {q.aiv ? 'The answer key was double-checked by a second, independent AI pass, but AI can still be wrong.' : 'The answer key was format-checked only, not independently verified.'} Cross-check with your textbook if it looks wrong.</div></div>}
    </div>
  );
}

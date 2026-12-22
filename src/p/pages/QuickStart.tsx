import { useEffect, useRef } from 'react';
import { Timer, Play } from 'lucide-react';
import { SPRINTS, sprintById, sprintSpec } from '../quickquiz';
import { useLaunch } from '../launch';
import { isSignedIn } from '../ui/Gate';
import { Icon, Spinner } from '../ui/kit';

/** #/quick/<id>: one-tap entry from the landing page strip. Starts the sprint automatically (after the free-account gate for guests). */
export default function QuickStart({ id }: { id: string }) {
  const { launch, busy } = useLaunch(); const s = sprintById(id); const tried = useRef(false);
  useEffect(() => {
    if (!s) return;
    const go = () => { if (tried.current || !isSignedIn()) return; tried.current = true; void launch(sprintSpec(s)); };
    go();
    // After a guest signs in from the gate modal, start the quiz they tapped.
    const again = () => setTimeout(go, 300);
    addEventListener('lp-gate-close', again); addEventListener('lp-cloud', again);
    return () => { removeEventListener('lp-gate-close', again); removeEventListener('lp-cloud', again); };
  }, [id]); // eslint-disable-line
  return (
    <div className="stack" data-quick-start>
      {busy && <div className="modal-bg"><div className="modal" style={{ maxWidth: 340, textAlign: 'center' }}><Spinner label="Building your quiz…" /></div></div>}
      <div className="page-head"><div><h1><Timer size={22} /> 10-Min Quick Quizzes</h1><p className="muted mt8">15 questions · 10 minutes · a fresh set every time.</p></div></div>
      <div className="card"><div className="qq-grid">{SPRINTS.map((x) => (
        <button key={x.id} className={'qq-card' + (s && x.id === s.id ? ' on' : '')} data-sprint={x.id} disabled={busy} onClick={() => launch(sprintSpec(x))}>
          <span className="qq-ic" style={{ background: `color-mix(in srgb, ${x.color} 14%, transparent)`, color: x.color }}><Icon name={x.icon} size={20} /></span>
          <span className="qq-tx"><b>{x.title}</b><span>{x.desc}</span></span>
          <span className="qq-go"><Play size={14} />Start</span>
        </button>))}</div></div>
    </div>
  );
}

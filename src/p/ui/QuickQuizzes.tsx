import { Timer, Play, Languages } from 'lucide-react';
import { SPRINTS, sprintSpec, SPRINT_N, SPRINT_MIN } from '../quickquiz';
import { useLaunch } from '../launch';
import { Icon, Spinner } from './kit';

/** Dashboard section: five 10-minute · 15-question sprints, a fresh set every time. */
export default function QuickQuizzes() {
  const { launch, busy } = useLaunch();
  return (
    <section className="card qq-sec" data-quick-quizzes aria-labelledby="qq-h">
      {busy && <div className="modal-bg"><div className="modal" style={{ maxWidth: 340, textAlign: 'center' }}><Spinner label="Building your quiz…" /></div></div>}
      <div className="card-head"><h3 id="qq-h"><Timer size={18} color="#f59e0b" />10-Min Quick Quizzes</h3><span className="small muted">{SPRINT_N} questions · {SPRINT_MIN} min · fresh every time</span></div>
      <div className="qq-grid">
        {SPRINTS.map((s) => (
          <button key={s.id} className="qq-card" data-sprint={s.id} disabled={busy} onClick={() => launch(sprintSpec(s))}>
            <span className="qq-ic" style={{ background: `color-mix(in srgb, ${s.color} 14%, transparent)`, color: s.color }}><Icon name={s.icon} size={20} /></span>
            <span className="qq-tx"><b>{s.title}</b><span>{s.desc}</span><span className="qq-meta"><Timer size={12} />{SPRINT_N} Qs · {SPRINT_MIN} min{s.telugu && <><Languages size={12} />తెలుగు</>}</span></span>
            <span className="qq-go"><Play size={14} />Start</span>
          </button>
        ))}
      </div>
    </section>
  );
}

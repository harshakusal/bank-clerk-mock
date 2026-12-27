import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, Check, Flame, Play, RotateCcw } from 'lucide-react';
import { useApp } from '../ctx';
import { useLaunch } from '../launch';
import { useSignedIn } from './Gate';
import { loadStreak, STREAK_EVENT } from '../streak';
import { dailyDoneToday, dailyPlan, dailySpec } from '../daily';

/** Dashboard card: one-click 10-question "Today's practice" set, with today's status and the current streak. Signed-in students only. */
export default function DailyPractice({ tick }: { tick?: number }) {
  const signedIn = useSignedIn();
  const { user } = useApp(); const { launch, busy } = useLaunch();
  const [local, setLocal] = useState(0); const [pick, setPick] = useState('');
  const [streak, setStreak] = useState(() => loadStreak(user.id));
  useEffect(() => { const f = () => { setStreak(loadStreak(user.id)); setLocal((t) => t + 1); }; f(); addEventListener(STREAK_EVENT, f); addEventListener('pn-wrong', f); addEventListener('storage', f); return () => { removeEventListener(STREAK_EVENT, f); removeEventListener('pn-wrong', f); removeEventListener('storage', f); }; }, [user.id, tick]);
  const plan = useMemo(() => dailyPlan(user.id), [user.id, tick, local]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = useMemo(() => dailyDoneToday(user.id), [user.id, tick, local]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!signedIn) return null;

  const start = () => { const spec = dailySpec(user.id, plan, pick); if (spec) void launch(spec); };
  const weakText = plan.mode === 'history' && plan.weakTopics.length ? 'your weak topics: ' + plan.weakTopics.slice(0, 2).join(', ') + (plan.weakTopics.length > 2 ? '…' : '') : '';
  const desc = plan.mode === 'history'
    ? (plan.wrong.length
      ? plan.wrong.length + ' of your past mistake' + (plan.wrong.length === 1 ? '' : 's') + ' + fresh questions from ' + (weakText || 'the topics you missed') + '.'
      : '10 fresh questions from ' + (weakText || 'your recent tests') + '.')
    : plan.mode === 'exam'
      ? '10 questions from your ' + (plan.exam.why === 'taken' ? 'most recent' : 'saved') + ' exam, ' + plan.exam.name + '.'
      : 'Pick the exam you are preparing for, and we will build today’s 10 questions from it.';
  const streakText = streak.current > 0 ? streak.current + '-day streak' : 'No streak yet';

  return (
    <div className="card row between wrap daily-practice" data-daily-practice style={{ gap: 14, borderColor: done ? 'color-mix(in srgb, var(--ok) 40%, transparent)' : 'color-mix(in srgb, var(--primary) 40%, transparent)' }}>
      <div className="row" style={{ gap: 12, minWidth: 0, flex: '1 1 280px', alignItems: 'flex-start' }}>
        <div className="cutoff-ic" style={{ background: done ? 'var(--ok)' : 'var(--primary)' }}>{done ? <Check size={22} color="#fff" /> : <CalendarCheck size={22} color="#fff" />}</div>
        <div style={{ minWidth: 0 }}>
          <div className="row wrap" style={{ gap: 8 }}>
            <span className="bold">Today's practice</span>
            <span className={'badge ' + (done ? 'b-ok' : 'b-pri')} data-daily-status>{done ? 'Done today · ' + done.score + '/' + done.max : 'Not done yet'}</span>
            <span className="badge" data-daily-streak><Flame size={12} /> {streakText}</span>
          </div>
          <div className="small muted mt4">{done ? 'Great work! Come back tomorrow for a fresh set.' : desc}</div>
          {plan.mode === 'pick' && !done && (
            <select className="select mt8" aria-label="Choose your exam" value={pick} onChange={(e) => setPick(e.target.value)} data-daily-pick style={{ maxWidth: '100%' }}>
              <option value="">Choose your exam…</option>
              {plan.choices.map((e) => <option key={e.id} value={e.id}>{e.short}</option>)}
            </select>
          )}
        </div>
      </div>
      <button className={'btn daily-start ' + (done ? '' : 'btn-primary')} disabled={busy || (plan.mode === 'pick' && !pick)} onClick={start} data-daily-start>
        {done ? <><RotateCcw size={15} />Practise again</> : <><Play size={15} />Start today's 10 questions</>}
      </button>
    </div>
  );
}

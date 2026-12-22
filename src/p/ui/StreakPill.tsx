import { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';
import { loadStreak, practisedToday, STREAK_EVENT } from '../streak';

/** Motivating daily study streak pill (prepnova_streak_v1). */
export default function StreakPill({ uid, tick }: { uid: string; tick?: number }) {
  const [s, setS] = useState(() => loadStreak(uid)); const [today, setToday] = useState(() => practisedToday(uid));
  useEffect(() => { const f = () => { setS(loadStreak(uid)); setToday(practisedToday(uid)); }; f(); addEventListener(STREAK_EVENT, f); addEventListener('storage', f); return () => { removeEventListener(STREAK_EVENT, f); removeEventListener('storage', f); }; }, [uid, tick]);
  const label = s.current > 0 ? `🔥 ${s.current}-day streak` : 'Start your streak today!';
  const hint = s.current > 0 ? (today ? 'Done for today · keep it going tomorrow' : 'Practise today to keep your streak') : 'Finish any mock or 10-min quiz today';
  return (
    <div className={'streak-pill' + (s.current > 0 ? ' on' : '')} data-streak-pill title={`Longest streak: ${s.longest} day${s.longest === 1 ? '' : 's'} · ${s.total} quizzes/mocks completed`}>
      <Flame size={16} />
      <b>{label}</b>
      <span className="streak-hint">{hint}</span>
      {s.longest > 0 && <span className="streak-best">Best {s.longest} · {s.total} done</span>}
    </div>
  );
}

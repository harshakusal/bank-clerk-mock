import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, Target, Bookmark, ChevronRight, Check } from 'lucide-react';
import { useApp } from '../ctx';
import { loadSummaries, loadBookmarks, todayKey } from '../store';
import { weakAreas } from '../analysis';
import { hashStr } from '../core';
import { useLaunch, quickSpec } from '../launch';

/** Three one-tap practice entries: Quiz of the day, weak topics and the revision list. No made-up numbers. */
export default function QuickPractice({ tick }: { tick: number }) {
  const { user } = useApp(); const { launch, busy } = useLaunch(); const [bm, setBm] = useState(() => loadBookmarks(user.id).length);
  useEffect(() => { const f = () => setBm(loadBookmarks(user.id).length); addEventListener('lp-bm', f); return () => removeEventListener('lp-bm', f); }, [user.id]);
  const sums = useMemo(() => loadSummaries(user.id), [user.id, tick]); const day = todayKey();
  const doneToday = sums.filter((s) => s.key === 'daily' && s.dateKey === day).slice(-1)[0];
  const weak = useMemo(() => {
    const m = new Map<string, { subject: string; topic: string; w: number }>();
    for (const s of sums.slice(-8)) for (const t of weakAreas(s)) { const k = t.subject + '|' + t.topic; const x = m.get(k) || { subject: t.subject, topic: t.topic, w: 0 }; x.w += 100 - t.acc + 1; m.set(k, x); }
    return Array.from(m.values()).sort((a, b) => b.w - a.w).slice(0, 6);
  }, [sums]);
  const daily = () => launch({ ...quickSpec('Quiz of the day', [{ subject: 'quant' }, { subject: 'reasoning' }, { subject: 'english' }, { subject: 'gk' }], 10, 'Exam-level', 10, { key: 'daily' }), seed: hashStr('daily' + day) >>> 0, seen: [] });
  const fix = () => launch(quickSpec('Weak-topic practice', weak.map((w) => ({ subject: w.subject, topics: [w.topic] })), 15, 'Moderate', 0, { practice: true, kind: 'practice', key: 'weak:mine' }));
  return (
    <div className="qp-grid">
      <button className="qp-card" disabled={busy} onClick={daily}>
        <span className="qp-ic"><CalendarCheck size={18} /></span>
        <span className="qp-tx"><b>Quiz of the day</b><span>{doneToday ? `Done today · scored ${doneToday.score}/${doneToday.max}` : '10 questions · 10 min · same set for everyone today'}</span></span>
        {doneToday ? <Check size={16} className="qp-go ok" /> : <ChevronRight size={16} className="qp-go" />}
      </button>
      <button className="qp-card" disabled={busy || !weak.length} onClick={fix}>
        <span className="qp-ic"><Target size={18} /></span>
        <span className="qp-tx"><b>Fix my weak topics</b><span>{weak.length ? `${weak.slice(0, 2).map((w) => w.topic).join(', ')}${weak.length > 2 ? ` +${weak.length - 2} more` : ''}` : 'Take a test first — we find weak topics from your answers'}</span></span>
        <ChevronRight size={16} className="qp-go" />
      </button>
      <a className="qp-card" href="#/revision">
        <span className="qp-ic"><Bookmark size={18} /></span>
        <span className="qp-tx"><b>Revision list</b><span>{bm ? `${bm} saved question${bm === 1 ? '' : 's'}` : 'Save tough questions with the bookmark icon'}</span></span>
        <ChevronRight size={16} className="qp-go" />
      </a>
    </div>
  );
}

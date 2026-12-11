import { useEffect, useState } from 'react';
import { Award, Users, Trophy, CloudOff } from 'lucide-react';
import { leaderboard, livePercentile, type LbRow, type LiveStats } from '../cloud';

/** Live percentile and leaderboard computed by the server from real stored attempts — never padded with made-up users. */
export default function LiveRank({ exam, pct, level, title }: { exam: string; pct: number; level?: string; title?: string }) {
  const [st, setSt] = useState<LiveStats | null>(null); const [lb, setLb] = useState<LbRow[] | null>(null); const [off, setOff] = useState(false); const [all, setAll] = useState(!level);
  useEffect(() => {
    let live = true;
    const go = () => Promise.all([livePercentile(exam, Math.max(0, pct), all ? undefined : level), leaderboard(exam)]).then(([a, b]) => { if (!live) return; setSt(a); setLb(b.leaderboard); setOff(false); }).catch(() => live && setOff(true));
    const t = setTimeout(go, 900); addEventListener('lp-cloud-sync', go);
    return () => { live = false; clearTimeout(t); removeEventListener('lp-cloud-sync', go); };
  }, [exam, pct, level, all]);
  if (off) return <div className="tiny muted row no-print" style={{ padding: '0 4px', gap: 6 }}><CloudOff size={14} />Live rank needs internet — your result is saved and will sync.</div>;
  if (!st) return <div className="card live-rank"><div className="row muted small"><div className="spinner" style={{ width: 18, height: 18 }} />Loading live rank…</div></div>;
  return (
    <div className="card live-rank">
      <div className="card-head"><h3><Award size={18} color="#d946ef" />Live rank{title ? ` · ${title}` : ''}</h3><span className="badge b-ok">Real data</span></div>
      {st.attempts > 0 && st.percentile != null ? <>
        <div className="grid g3 lr-kpis">
          <div className="kpi-mini"><b>{st.percentile}</b><span>Percentile</span></div>
          <div className="kpi-mini"><b>#{st.rank}</b><span>of {st.attempts} attempts</span></div>
          <div className="kpi-mini"><b>{st.average_pct}%</b><span>Average score</span></div>
        </div>
        <p className="small muted mt12"><Users size={14} style={{ verticalAlign: -2 }} /> You scored higher than {st.percentile}% of {st.attempts} real attempt{st.attempts === 1 ? '' : 's'} by {st.participants} learner{st.participants === 1 ? '' : 's'} on PrepNova. Top score: {st.top_pct}%.{st.attempts < 20 ? ' Few people have taken this test so far, so the percentile will change as more learners join.' : ''}</p>
      </> : <p className="small muted">No other real attempts of this test yet — you are among the first. Your rank appears as soon as others take it. We never show made-up ranks.</p>}
      {level && <label className="row tiny muted mt8" style={{ gap: 6 }}><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} />Compare with all difficulty levels</label>}
      {lb && lb.length > 0 && <div className="mt12">
        <div className="tiny bold muted mb8"><Trophy size={13} style={{ verticalAlign: -2 }} /> LEADERBOARD (best score per signed-in learner)</div>
        <div className="lb-list">{lb.slice(0, 10).map((r) => <div key={r.rank} className={'lb-row' + (r.you ? ' you' : '')}><span className="lb-rank">{r.rank}</span><span className="flex1 lb-name">{r.name}{r.you ? ' (you)' : ''}</span><span className="tiny muted">{r.attempts}×</span><b>{r.best_pct}%</b></div>)}</div>
      </div>}
    </div>
  );
}

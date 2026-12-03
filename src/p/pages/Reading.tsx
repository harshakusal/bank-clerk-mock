import { useState } from 'react';
import { BookOpen, Play, Square, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { useApp } from '../ctx';
import { addSkill, loadSkills } from '../store';
import { READING } from '../content/passages';
import { clock } from '../analysis';
import { ChartBox } from '../ui/charts';

export default function Reading() {
  const { user, toast } = useApp(); const [i, setI] = useState(0); const p = READING[i];
  const [phase, setPhase] = useState<'idle' | 'reading' | 'quiz' | 'done'>('idle'); const [t0, setT0] = useState(0); const [secs, setSecs] = useState(0); const [ans, setAns] = useState<(number | null)[]>([]);
  const words = p.text.split(/\s+/).length; const wpm = secs ? Math.round(words / (secs / 60)) : 0;
  const score = ans.filter((a, k) => a === p.qs[k].ans).length;
  const pick = (k: number) => { setI(k); setPhase('idle'); setAns([]); setSecs(0); };
  const submit = () => { setPhase('done'); const comp = Math.round((score / p.qs.length) * 100); addSkill(user.id, 'reading', { at: new Date().toISOString(), score: wpm, detail: { comp, passage: p.title } }); toast(`Saved: ${wpm} WPM · ${comp}% comprehension`); };
  const hist = loadSkills(user.id).reading || [];
  return (
    <div className="stack">
      <div className="page-head" style={{ marginBottom: 0 }}><div><h1>Reading speed</h1><p>Read a passage at your normal pace, then answer questions. Good exam readers aim for 200–250 WPM with 80%+ comprehension.</p></div></div>
      <div className="row wrap" style={{ gap: 8 }}>{READING.map((r, k) => <span key={r.title} className={'chip' + (k === i ? ' on' : '')} onClick={() => pick(k)}>{r.title} · {r.level}</span>)}</div>
      <div className="grid g3" style={{ alignItems: 'start' }}>
        <div className="card span2">
          <div className="card-head"><h3><BookOpen size={18} />{p.title}</h3><span className="badge">{words} words · {p.level}</span></div>
          {phase === 'idle' ? <div className="empty"><p>The passage is hidden until you start, so the timer is fair.</p><button className="btn btn-primary btn-lg mt16" onClick={() => { setPhase('reading'); setT0(Date.now()); }}><Play size={17} />Start reading</button></div>
            : <p style={{ fontSize: 17, lineHeight: 1.85, filter: phase === 'quiz' ? 'blur(5px)' : undefined, userSelect: 'none' }}>{p.text}</p>}
          {phase === 'reading' && <button className="btn btn-primary mt16" onClick={() => { setSecs((Date.now() - t0) / 1000); setPhase('quiz'); setAns(Array(p.qs.length).fill(null)); }}><Square size={15} />I've finished reading</button>}
        </div>
        <div className="card"><div className="card-head"><h3>Result</h3></div>
          {secs ? <><div className="kpi"><div><div className="v">{wpm}</div><div className="l">words per minute · {clock(secs)}</div></div></div>{phase === 'done' && <div className="kpi mt12"><div><div className="v">{score}/{p.qs.length}</div><div className="l">comprehension</div></div></div>}<p className="tiny muted mt12">{wpm < 150 ? 'Try reading in phrases instead of word by word.' : wpm > 350 ? 'Very fast — make sure comprehension stays high.' : 'Good pace for competitive exams.'}</p></> : <p className="small muted">Start reading to measure your speed.</p>}
        </div>
      </div>
      {(phase === 'quiz' || phase === 'done') && <div className="card"><div className="card-head"><h3>Comprehension</h3></div>
        {p.qs.map((q, k) => <div key={k} className="qcard"><div className="bold small">{k + 1}. {q.q}</div><div className="opts" style={{ marginTop: 10 }}>{q.opts.map((o, j) => { let c = 'opt'; if (phase === 'done') { if (j === q.ans) c += ' right'; else if (ans[k] === j) c += ' wrong'; } else if (ans[k] === j) c += ' sel'; return <button key={j} className={c} disabled={phase === 'done'} style={{ padding: '9px 12px' }} onClick={() => setAns((a) => a.map((x, m) => (m === k ? j : x)))}><span className="k">{'ABCD'[j]}</span>{o}{phase === 'done' && j === q.ans && <CheckCircle2 size={16} color="var(--ok)" style={{ marginLeft: 'auto' }} />}{phase === 'done' && ans[k] === j && j !== q.ans && <XCircle size={16} color="var(--bad)" style={{ marginLeft: 'auto' }} />}</button>; })}</div></div>)}
        {phase === 'quiz' ? <button className="btn btn-primary mt16" disabled={ans.some((a) => a == null)} onClick={submit}>Submit answers</button> : <button className="btn mt16" onClick={() => pick((i + 1) % READING.length)}><RotateCcw size={15} />Next passage</button>}
      </div>}
      {hist.length > 0 && <div className="card"><div className="card-head"><h3>Reading progress</h3></div><ChartBox height={200} config={{ type: 'line', data: { labels: hist.slice(-20).map((h) => new Date(h.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })), datasets: [{ label: 'WPM', data: hist.slice(-20).map((h) => h.score), borderColor: '#0ea5e9', tension: 0.35 }, { label: 'Comprehension %', data: hist.slice(-20).map((h) => Number(h.detail?.comp ?? 0)), borderColor: '#10b981', tension: 0.35 }] } }} /></div>}
    </div>
  );
}

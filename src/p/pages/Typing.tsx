import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, RotateCcw, Timer, Target, Gauge, Trophy } from 'lucide-react';
import { useApp } from '../ctx';
import { addSkill, loadSkills } from '../store';
import { TYPING_TEXTS, DRILLS } from '../content/passages';
import { ChartBox } from '../ui/charts';
import { clock } from '../analysis';

const MODES = [
  { id: 'p1', name: 'Quick test', secs: 60, target: 30, note: '1 minute warm-up' },
  { id: 'p3', name: '3-minute test', secs: 180, target: 35, note: 'Standard practice' },
  { id: 'ssc', name: 'SSC CHSL/CGL style', secs: 600, target: 35, note: '10 min · 35 WPM English (≈10,500 key depressions/hour) — practice approximation' },
  { id: 'dest', name: 'SSC DEST style', secs: 900, target: 2000, note: '15 min · target 2000 key depressions — practice approximation', keys: true },
  { id: 'court', name: 'Court / typist style', secs: 600, target: 40, note: '10 min · 40 WPM — common for court clerk/typist tests' },
] as const;

export default function Typing() {
  const { user, toast } = useApp(); const [tab, setTab] = useState<'test' | 'drills'>('test');
  const [mode, setMode] = useState<(typeof MODES)[number]>(MODES[0]); const [ti, setTi] = useState(0); const [drill, setDrill] = useState(0);
  const target = useMemo(() => { if (tab === 'drills') return Array(4).fill(DRILLS[drill].text).join(' '); const t = TYPING_TEXTS; const parts: string[] = []; let i = ti; while (parts.join(' ').length < (mode.secs / 60) * 60 * 6) { parts.push(t[i % t.length].text); i++; } return parts.join(' '); }, [tab, mode, ti, drill]);
  const [typed, setTyped] = useState(''); const [start, setStart] = useState<number | null>(null); const [now, setNow] = useState(Date.now()); const [done, setDone] = useState(false); const [keys, setKeys] = useState(0);
  const ref = useRef<HTMLTextAreaElement>(null);
  const secs = tab === 'drills' ? 0 : mode.secs; const elapsed = start ? (now - start) / 1000 : 0; const left = secs ? Math.max(0, secs - elapsed) : 0;
  useEffect(() => { if (!start || done) return; const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, [start, done]);
  const reset = () => { setTyped(''); setStart(null); setDone(false); setKeys(0); setTimeout(() => ref.current?.focus(), 30); };
  useEffect(reset, [tab, mode, ti, drill]);
  let correct = 0, errors = 0; for (let i = 0; i < typed.length; i++) (typed[i] === target[i] ? correct++ : errors++);
  const mins = Math.max(elapsed, 1) / 60; const gross = Math.round(typed.length / 5 / mins); const net = Math.max(0, Math.round((typed.length / 5 - errors) / mins)); const acc = typed.length ? Math.round((correct / typed.length) * 1000) / 10 : 100;
  const finish = () => { if (done) return; setDone(true); if (typed.length > 20) { addSkill(user.id, 'typing', { at: new Date().toISOString(), score: net, detail: { gross, acc, errors, keys, mode: tab === 'drills' ? 'drill' : mode.id, secs: Math.round(elapsed) } }); toast(`Saved: ${net} WPM, ${acc}% accuracy`); } };
  useEffect(() => { if (start && !done && ((secs && left <= 0) || typed.length >= target.length)) finish(); }); // eslint-disable-line
  const hist = loadSkills(user.id).typing || [];
  const win = 260; const from = Math.max(0, typed.length - 80);
  return (
    <div className="stack">
      <div className="page-head" style={{ marginBottom: 0 }}><div><h1>Typing tutor & test</h1><p>Practise drills, then take timed tests with live WPM and accuracy. Modes approximate SSC and court typing tests (patterns can change — check the official notice).</p></div></div>
      <div className="tabs"><button className={tab === 'test' ? 'on' : ''} onClick={() => setTab('test')}><Timer size={15} />Typing test</button><button className={tab === 'drills' ? 'on' : ''} onClick={() => setTab('drills')}><Keyboard size={15} />Tutor drills</button></div>
      <div className="card">
        <div className="row wrap" style={{ gap: 8 }}>{tab === 'test' ? MODES.map((m) => <span key={m.id} className={'chip' + (mode.id === m.id ? ' on' : '')} onClick={() => setMode(m)}>{m.name}</span>) : DRILLS.map((d, i) => <span key={d.title} className={'chip' + (drill === i ? ' on' : '')} onClick={() => setDrill(i)}>{d.title}</span>)}{tab === 'test' && <select className="select" style={{ width: 'auto', marginLeft: 'auto' }} value={ti} onChange={(e) => setTi(+e.target.value)}>{TYPING_TEXTS.map((t, i) => <option key={t.title} value={i}>Passage: {t.title}</option>)}</select>}</div>
        {tab === 'test' && <p className="tiny muted mt8">{mode.note}</p>}
        <div className="grid g4 mt16">
          {[[<Timer key="t" size={18} />, secs ? clock(left) : clock(elapsed), secs ? 'Time left' : 'Time'], [<Gauge key="g" size={18} />, net, 'Net WPM'], [<Target key="a" size={18} />, acc + '%', 'Accuracy'], [<Keyboard key="k" size={18} />, keys, 'Key depressions']].map(([ic, v, l]) => <div key={l as string} className="kpi" style={{ padding: 12, borderRadius: 14, background: 'var(--surface-2)' }}><span style={{ color: 'var(--primary)' }}>{ic}</span><div><div className="v" style={{ fontSize: 22 }}>{v}</div><div className="l">{l}</div></div></div>)}
        </div>
        <div className="typing-box mt16" onClick={() => ref.current?.focus()} aria-hidden>
          {from > 0 && <span className="rest">…</span>}
          {target.slice(from, typed.length).split('').map((c, i) => <span key={i} className={typed[from + i] === c ? 'ok' : 'no'}>{c}</span>)}
          <span className="cur" />
          <span className="rest">{target.slice(typed.length, typed.length + win)}</span>
        </div>
        <textarea ref={ref} className="input mt12" rows={2} value={typed} disabled={done} placeholder={start ? '' : 'Start typing here — the timer starts with your first key'} onKeyDown={(e) => { if (e.key.length === 1 || e.key === 'Backspace') setKeys((k) => k + 1); }} onChange={(e) => { if (done) return; if (!start) { setStart(Date.now()); setNow(Date.now()); } setTyped(e.target.value.slice(0, target.length)); }} onPaste={(e) => e.preventDefault()} spellCheck={false} autoCorrect="off" autoCapitalize="off" aria-label="Typing input" />
        <div className="row mt12"><button className="btn" onClick={reset}><RotateCcw size={15} />Restart</button>{start && !done && <button className="btn btn-primary" onClick={finish}>Finish now</button>}</div>
        {done && <div className="note ok mt16"><Trophy size={16} /><div><b>Result:</b> {net} net WPM ({gross} gross), {acc}% accuracy, {errors} errors, {keys} key depressions in {clock(elapsed)}.{tab === 'test' && !('keys' in mode) ? (net >= mode.target ? ` ✓ Meets the ${mode.target} WPM practice target.` : ` Target: ${mode.target} WPM — keep practising.`) : ''}{'keys' in mode && tab === 'test' ? (keys >= mode.target ? ' ✓ Reached 2000 key depressions.' : ` ${mode.target - keys} key depressions short of 2000.`) : ''}</div></div>}
      </div>
      <div className="card"><div className="card-head"><h3>Your progress</h3><span className="small muted">{hist.length} sessions{hist.length ? ` · best ${Math.max(...hist.map((h) => h.score))} WPM` : ''}</span></div>
        {hist.length ? <ChartBox height={220} config={{ type: 'line', data: { labels: hist.slice(-25).map((h) => new Date(h.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })), datasets: [{ label: 'Net WPM', data: hist.slice(-25).map((h) => h.score), borderColor: '#14b8a6', backgroundColor: 'rgba(20,184,166,.15)', fill: true, tension: 0.35 }, { label: 'Accuracy %', data: hist.slice(-25).map((h) => Number(h.detail?.acc ?? 0)), borderColor: '#8b5cf6', tension: 0.35 }] } }} /> : <p className="small muted">Finish a test to start your progress chart.</p>}
      </div>
    </div>
  );
}

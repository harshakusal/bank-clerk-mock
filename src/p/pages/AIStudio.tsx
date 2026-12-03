import { useState, useRef, useEffect } from 'react';
import { Sparkles, Wand2, Play, BookOpenCheck, Send, Bot, AlertTriangle, Info, Settings } from 'lucide-react';
import { useApp } from '../ctx';
import { aiQuestions, chat, providerLabel, type Msg } from '../ai';
import { LEVELS, type Level } from '../core';
import { Note, Spinner } from '../ui/kit';
import { useLaunch } from '../launch';
import { matchTopics } from '../topicMatch';
import { subjectName } from '../bank';
import type { Paper } from '../store';

const IDEAS = ['SSC CGL level Profit & Loss, successive discounts', 'NEET Biology: Human digestive system enzymes', 'JEE Main: Rotational motion moment of inertia', 'Indian Constitution Fundamental Rights articles', 'Class 10 Trigonometry heights and distances', 'Banking awareness: RBI monetary policy tools', 'Java OOP concepts for placement interviews', 'English: tenses error spotting'];

export default function AIStudio() {
  const { startPaper, toast } = useApp(); const { launch, busy: lb } = useLaunch();
  const [prompt, setPrompt] = useState(''); const [n, setN] = useState(10); const [level, setLevel] = useState<Level>('Moderate'); const [mins, setMins] = useState(10);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [practice, setPractice] = useState(false);
  async function generate() {
    if (prompt.trim().length < 3) { setErr('Describe the topic first.'); return; }
    setBusy(true); setErr('');
    try {
      const qs = await aiQuestions(prompt.trim(), n, level);
      if (qs.length < Math.min(3, n)) throw new Error('The AI returned too few valid questions.');
      const paper: Paper = { id: Date.now().toString(36), title: 'AI · ' + prompt.trim().slice(0, 60), kind: 'ai', key: 'ai:' + prompt.trim().toLowerCase().slice(0, 40), level, sections: [{ name: 'AI quiz', start: 0, end: qs.length, pos: 1, neg: practice ? 0 : 0.25 }], questions: qs, minutes: mins, sectional: false, practice, createdAt: new Date().toISOString() };
      toast(`${qs.length} AI questions ready`); startPaper(paper);
    } catch (e) {
      const f = matchTopics(prompt);
      setErr(`${(e as Error).message}${f.length ? ' You can use the built-in verified question bank instead.' : ''}`);
    } finally { setBusy(false); }
  }
  const fb = matchTopics(prompt);
  const fallback = () => launch({ title: 'Bank · ' + prompt.trim().slice(0, 50), kind: practice ? 'practice' : 'custom', key: 'fb:' + fb.map((f) => f.topics?.[0]).join('+'), level, minutes: practice ? 0 : mins, sectional: false, practice, sections: [{ name: 'Mixed', count: n, from: fb, pos: 1, neg: practice ? 0 : 0.25 }] });
  return (
    <div className="stack">
      {(busy || lb) && <div className="modal-bg"><div className="modal" style={{ maxWidth: 380, textAlign: 'center' }}><Spinner label={busy ? 'AI is writing your questions…' : 'Building test…'} /><p className="tiny muted">The free AI can take 10–60 seconds.</p></div></div>}
      <div className="hero"><div className="row wrap between" style={{ gap: 20 }}><div><div className="row"><Sparkles size={22} /><span className="bold small" style={{ opacity: .9 }}>AI STUDIO</span></div><h1 className="mt8">Type any topic. Get a test.</h1><p className="muted mt8" style={{ maxWidth: 560 }}>Generate a fresh quiz on anything — a chapter, an exam, an interview subject — or ask the AI doubt-solver. If the AI is busy, use the verified built-in bank with one click.</p></div><div className="glass small"><div className="bold">Provider</div><div style={{ opacity: .85 }}>{providerLabel()}</div><a href="#/settings" className="tiny" style={{ color: '#fff', textDecoration: 'underline' }}>Change in Settings</a></div></div></div>
      <div className="grid g3" style={{ alignItems: 'start' }}>
        <div className="card span2">
          <div className="card-head"><h3><Wand2 size={18} color="#d946ef" />Prompt-to-test</h3></div>
          <textarea className="input" rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g. 15 hard questions on Time & Work with pipes and cisterns, SSC CGL level" />
          <div className="row wrap mt8" style={{ gap: 6 }}>{IDEAS.map((i) => <span key={i} className="chip" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => setPrompt(i)}>{i}</span>)}</div>
          <div className="grid g3 mt16">
            <label className="field">Questions: {n}<input type="range" min={5} max={25} value={n} onChange={(e) => setN(+e.target.value)} /></label>
            <div><div className="small bold mb8" style={{ color: 'var(--text-2)' }}>Difficulty</div><div className="seg">{LEVELS.map((l) => <button key={l} className={level === l ? 'on' : ''} onClick={() => setLevel(l)}>{l}</button>)}</div></div>
            <div><div className="small bold mb8" style={{ color: 'var(--text-2)' }}>Mode</div><div className="seg"><button className={!practice ? 'on' : ''} onClick={() => setPractice(false)}>Timed</button><button className={practice ? 'on' : ''} onClick={() => setPractice(true)}>Practice</button></div>{!practice && <label className="row tiny mt8">Minutes <input className="input" type="number" min={1} max={120} value={mins} onChange={(e) => setMins(Math.max(1, +e.target.value || 1))} style={{ width: 70, padding: '5px 8px' }} /></label>}</div>
          </div>
          {err && <Note kind="warn" style={{ marginTop: 14 }}>{err}</Note>}
          <div className="row wrap mt16"><button className="btn btn-primary btn-lg" onClick={generate} disabled={busy}><Sparkles size={17} />Generate with AI</button>{fb.length > 0 && <button className="btn btn-lg" onClick={fallback}><BookOpenCheck size={17} />Use verified bank ({fb.map((f) => f.topics?.[0]).slice(0, 3).join(', ')})</button>}</div>
          <div className="row tiny muted mt12"><AlertTriangle size={13} />AI questions are checked for format (4 distinct options, one answer) but the facts are not independently verified. Built-in bank questions are verified by code.</div>
        </div>
        <div className="card"><div className="card-head"><h3><Info size={18} />How it works</h3></div><ul className="ticks small"><li>Default AI: <b>Pollinations</b> — free, no key, best-effort; may be slow or rate-limited at busy times.</li><li>Add your own OpenAI or Gemini key in <a href="#/settings">Settings</a> for faster, more reliable results. The key stays in this browser only.</li><li>Only your prompt is sent — never your account or history.</li><li>If the AI fails, we fall back to the built-in generators matched to your words.</li></ul>{fb.length > 0 && <><div className="divider" /><div className="tiny muted bold mb8">MATCHED BUILT-IN TOPICS</div><div className="row wrap" style={{ gap: 6 }}>{fb.map((f) => <span key={f.subject + f.topics} className="badge">{subjectName(f.subject)} › {f.topics?.[0]}</span>)}</div></>}</div>
      </div>
      <Doubts />
    </div>
  );
}

function Doubts() {
  const [msgs, setMsgs] = useState<Msg[]>([]); const [text, setText] = useState(''); const [busy, setBusy] = useState(false); const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [msgs, busy]);
  async function send() {
    const t = text.trim(); if (!t || busy) return; const next: Msg[] = [...msgs, { role: 'user', content: t }]; setMsgs(next); setText(''); setBusy(true);
    try { const r = await chat([{ role: 'system', content: 'You are a friendly tutor for Indian students (Class 10, Inter, JEE, NEET, banking, SSC, UPSC, placements). Explain step by step in simple English. Show a shortcut if one exists. If you are not sure of a fact, say so. Plain text, no markdown tables.' }, ...next.slice(-10)]); setMsgs([...next, { role: 'assistant', content: r }]); }
    catch (e) { setMsgs([...next, { role: 'assistant', content: '⚠ ' + (e as Error).message }]); } finally { setBusy(false); }
  }
  return (
    <div className="card">
      <div className="card-head"><h3><Bot size={18} color="var(--primary)" />AI doubt solver & study coach</h3>{msgs.length > 0 && <button className="btn btn-ghost btn-sm" onClick={() => setMsgs([])}>Clear</button>}</div>
      <div className="chat" style={{ maxHeight: 420, overflowY: 'auto', padding: 4 }}>
        {!msgs.length && <div className="row wrap" style={{ gap: 6 }}>{['Explain the shortcut for successive percentage change', 'How do I plan 60 days for IBPS PO prelims?', 'Why is the derivative of sin x equal to cos x?', 'Difference between mitosis and meiosis in simple words'].map((s) => <span key={s} className="chip" onClick={() => setText(s)}>{s}</span>)}</div>}
        {msgs.map((m, i) => <div key={i} className={'bubble ' + (m.role === 'user' ? 'me' : 'ai')}>{m.content}</div>)}
        {busy && <div className="bubble ai"><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, display: 'inline-block' }} /></div>}
        <div ref={end} />
      </div>
      <form className="row mt12" onSubmit={(e) => { e.preventDefault(); send(); }}><input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask any doubt…" /><button className="btn btn-primary" disabled={busy || !text.trim()}><Send size={16} /></button><a className="btn btn-ghost btn-icon" href="#/settings" title="AI settings"><Settings size={16} /></a></form>
    </div>
  );
}

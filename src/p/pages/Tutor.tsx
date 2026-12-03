import { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Square, Send, Volume2, VolumeX, Sparkles, Flame, Trophy, Briefcase, Plane, Coffee, Building2, GraduationCap, Users, RotateCcw, CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../ctx';
import { addSkill, loadSkills, todayKey } from '../store';
import { chat, extractJSON, providerLabel, type Msg } from '../ai';
import { useSTT, speak, stopSpeaking, ttsSupported } from '../speech';
import { Note, Ring } from '../ui/kit';
import { ChartBox } from '../ui/charts';

interface Turn { role: 'user' | 'ai'; text: string; fix?: { corrected: string; explanation: string } | null; better?: string; score?: number; clarity?: number }
const SCEN = [
  { id: 'interview', icon: <Briefcase size={18} />, c: '#6366f1', t: 'Job interview', d: 'HR + technical warm-up questions', sys: 'You are an HR interviewer at an Indian company interviewing the user for a job they mention (ask if unknown). Ask one question at a time, follow up naturally.' },
  { id: 'bank', icon: <Building2 size={18} />, c: '#059669', t: 'Bank interview', d: 'IBPS/SBI final interview panel', sys: 'You are a panel member in an Indian public-sector bank interview (IBPS/SBI). Ask about background, banking awareness basics and situational questions, one at a time.' },
  { id: 'office', icon: <Users size={18} />, c: '#0ea5e9', t: 'Office talk', d: 'Meetings, updates, asking for help', sys: 'You are a friendly team lead in an office. Role-play daily work conversations: stand-up updates, asking for leave, clarifying tasks.' },
  { id: 'travel', icon: <Plane size={18} />, c: '#f59e0b', t: 'Travel', d: 'Airport, hotel, directions', sys: 'You play staff the user meets while travelling: airport check-in, hotel reception, asking directions. Switch roles naturally.' },
  { id: 'daily', icon: <Coffee size={18} />, c: '#ec4899', t: 'Daily life', d: 'Shopping, phone calls, small talk', sys: 'You are a friendly neighbour making small talk and helping with daily-life situations like shopping, calling customer care or meeting new people.' },
  { id: 'college', icon: <GraduationCap size={18} />, c: '#8b5cf6', t: 'College & GD', d: 'Group discussion, viva, presentations', sys: 'You moderate a group discussion or viva for a college student. Give a topic, ask the user for their view, counter politely, and encourage structured points.' },
  { id: 'free', icon: <MessageCircle size={18} />, c: '#14b8a6', t: 'Free talk', d: 'Talk about anything', sys: 'You are a warm English conversation partner. Talk about anything the user likes. Ask open questions.' },
];
const RULES = 'You are also an English coach for an Indian learner. Reply ONLY as JSON: {"reply": "your conversational reply (1-3 short sentences, end with a question to keep the talk going)", "correction": null or {"corrected": "the user\'s last message rewritten with correct grammar", "explanation": "one short simple reason"}, "better": "a more natural/fluent way to say the user\'s last message", "score": 0-10 fluency & grammar score for the user\'s last message}. Correction must be null if the user\'s message had no real mistakes. Keep language simple (CEFR B1).';

export default function Tutor() {
  const { user, toast } = useApp(); const [sc, setSc] = useState<(typeof SCEN)[number] | null>(null); const [turns, setTurns] = useState<Turn[]>([]); const [text, setText] = useState(''); const [busy, setBusy] = useState(false); const [voice, setVoice] = useState(ttsSupported()); const [err, setErr] = useState('');
  const stt = useSTT(); const end = useRef<HTMLDivElement>(null); const [ended, setEnded] = useState(false);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [turns, busy, stt.interim]);
  useEffect(() => () => stopSpeaking(), []);
  const hist = loadSkills(user.id).speaking || []; const days = new Set(hist.map((h) => todayKey(new Date(h.at)))); let streak = 0; { const d = new Date(); if (!days.has(todayKey(d))) d.setDate(d.getDate() - 1); while (days.has(todayKey(d))) { streak++; d.setDate(d.getDate() - 1); } }
  const userTurns = turns.filter((t) => t.role === 'user'); const scored = userTurns.filter((t) => t.score != null);
  const fluency = useMemo(() => { if (!scored.length) return 0; const g = scored.reduce((a, t) => a + (t.score || 0), 0) / scored.length * 10; const words = userTurns.reduce((a, t) => a + t.text.split(/\s+/).length, 0) / Math.max(1, userTurns.length); const len = Math.min(100, (words / 15) * 100); const cl = userTurns.filter((t) => t.clarity).length ? userTurns.filter((t) => t.clarity).reduce((a, t) => a + (t.clarity || 0), 0) / userTurns.filter((t) => t.clarity).length * 100 : g; return Math.round(g * 0.6 + len * 0.2 + cl * 0.2); }, [turns]); // eslint-disable-line

  async function ask(history: Turn[], scen: (typeof SCEN)[number]) {
    setBusy(true); setErr('');
    const msgs: Msg[] = [{ role: 'system', content: scen.sys + ' ' + RULES }, ...history.slice(-12).map((t): Msg => ({ role: t.role === 'user' ? 'user' : 'assistant', content: t.role === 'user' ? t.text : JSON.stringify({ reply: t.text }) }))];
    if (!history.length) msgs.push({ role: 'user', content: '(Start the role-play with a short greeting and your first question. correction must be null, score 0.)' });
    try {
      const raw = await chat(msgs, { json: true, timeoutMs: 60000 });
      let j: { reply?: string; correction?: Turn['fix']; better?: string; score?: number };
      try { j = extractJSON(raw); } catch { j = { reply: raw }; }
      const reply = String(j.reply || '').trim() || 'Could you say that again?';
      const updated = history.slice(); const last = updated[updated.length - 1];
      if (last?.role === 'user') updated[updated.length - 1] = { ...last, fix: j.correction && j.correction.corrected && j.correction.corrected.trim().toLowerCase() !== last.text.trim().toLowerCase() ? j.correction : null, better: j.better, score: typeof j.score === 'number' ? Math.max(0, Math.min(10, j.score)) : undefined };
      setTurns([...updated, { role: 'ai', text: reply }]); if (voice) speak(reply);
    } catch (e) { setErr((e as Error).message); setTurns(history); } finally { setBusy(false); }
  }
  const begin = (s: (typeof SCEN)[number]) => { setSc(s); setTurns([]); setEnded(false); ask([], s); };
  const send = (t: string, clarity?: number) => { const v = t.trim(); if (!v || !sc || busy) return; stopSpeaking(); const h = [...turns, { role: 'user' as const, text: v, clarity }]; setTurns(h); setText(''); ask(h, sc); };
  const finish = () => { if (userTurns.length >= 2) { addSkill(user.id, 'speaking', { at: new Date().toISOString(), score: fluency, detail: { scenario: sc!.t, turns: userTurns.length, fixes: userTurns.filter((t) => t.fix).length } }); toast(`Session saved · fluency ${fluency}`); } setEnded(true); stopSpeaking(); };

  if (!sc) return (
    <div className="stack">
      <div className="hero"><div className="row wrap between" style={{ gap: 20 }}><div><div className="row"><Mic size={20} /><span className="small bold" style={{ opacity: .9 }}>AI ENGLISH TUTOR</span></div><h1 className="mt8">Speak English with confidence.</h1><p className="muted mt8" style={{ maxWidth: 560 }}>Have real conversations by voice or text. After every reply you get grammar corrections, a more natural way to say it, and a fluency score. Practise a little every day to build your streak.</p></div><div className="row" style={{ gap: 12 }}><div className="glass" style={{ textAlign: 'center' }}><Flame size={22} /><div className="bold" style={{ fontSize: 22 }}>{streak}</div><div className="tiny" style={{ opacity: .85 }}>day streak</div></div><div className="glass" style={{ textAlign: 'center' }}><Trophy size={22} /><div className="bold" style={{ fontSize: 22 }}>{hist.length ? Math.max(...hist.map((h) => h.score)) : '—'}</div><div className="tiny" style={{ opacity: .85 }}>best fluency</div></div></div></div></div>
      {!stt.supported && <Note kind="warn">Voice input needs Chrome or Edge (desktop or Android). You can still practise by typing.</Note>}
      <h2>Choose a role-play</h2>
      <div className="grid gauto">{SCEN.map((s) => <button key={s.id} className="card hover" style={{ textAlign: 'left' }} onClick={() => begin(s)}><div className="icon-tile" style={{ background: `color-mix(in srgb, ${s.c} 14%, transparent)`, color: s.c }}>{s.icon}</div><h3 className="mt12">{s.t}</h3><p className="small muted mt8">{s.d}</p></button>)}</div>
      {hist.length > 0 && <div className="card"><div className="card-head"><h3>Fluency progress</h3><span className="small muted">{hist.length} sessions</span></div><ChartBox height={200} config={{ type: 'line', data: { labels: hist.slice(-20).map((h) => new Date(h.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })), datasets: [{ label: 'Fluency', data: hist.slice(-20).map((h) => h.score), borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,.12)', fill: true, tension: 0.35 }] }, options: { scales: { y: { min: 0, max: 100 } } } as never }} /></div>}
      <p className="tiny muted">AI: {providerLabel()}. Your messages are sent to the AI only during a session. Voice is converted to text by your browser's speech service. “Clarity” uses the browser's speech-recognition confidence — a rough guide to pronunciation, not a certified score.</p>
    </div>
  );
  return (
    <div className="grid g3" style={{ alignItems: 'start' }}>
      <div className="card span2" style={{ display: 'flex', flexDirection: 'column', minHeight: '70vh' }}>
        <div className="card-head"><h3><span style={{ color: sc.c }}>{sc.icon}</span>{sc.t}</h3><div className="row"><button className="btn btn-ghost btn-icon" title={voice ? 'Mute AI voice' : 'Speak replies'} onClick={() => { setVoice(!voice); stopSpeaking(); }}>{voice ? <Volume2 size={17} /> : <VolumeX size={17} />}</button><button className="btn btn-sm" onClick={() => { finish(); setSc(null); }}>End session</button></div></div>
        <div className="chat flex1" style={{ overflowY: 'auto', maxHeight: '58vh', padding: 4 }}>
          {turns.map((t, i) => <div key={i} className={'bubble ' + (t.role === 'user' ? 'me' : 'ai')} style={{ position: 'relative' }}>{t.text}{t.role === 'ai' && ttsSupported() && <button className="btn btn-ghost btn-icon" style={{ padding: 3, marginLeft: 6, verticalAlign: 'middle' }} onClick={() => speak(t.text)} aria-label="Play"><Volume2 size={14} /></button>}{t.role === 'user' && (t.fix || t.better || t.score != null) && <div className="fix" style={{ color: 'var(--text-2)' }}>{t.fix ? <><b>✎ Correct:</b> {t.fix.corrected}<div className="tiny mt8">{t.fix.explanation}</div></> : <span className="row" style={{ gap: 6 }}><CheckCircle2 size={14} color="var(--ok)" />No grammar mistakes</span>}{t.better && <div className="mt8"><b>✦ More natural:</b> {t.better}</div>}{t.score != null && <div className="tiny mt8">Score {t.score}/10{t.clarity ? ` · clarity ${Math.round(t.clarity * 100)}%` : ''}</div>}</div>}</div>)}
          {stt.listening && <div className="bubble me" style={{ opacity: .7 }}>{stt.interim || 'Listening…'}</div>}
          {busy && <div className="bubble ai"><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, display: 'inline-block' }} /></div>}
          <div ref={end} />
        </div>
        {err && <Note kind="bad" style={{ margin: '8px 0' }}>{err} <button className="btn btn-sm mt8" onClick={() => ask(turns, sc)}><RotateCcw size={13} />Retry</button></Note>}
        {stt.error && <Note kind="warn" style={{ margin: '8px 0' }}>{stt.error}</Note>}
        {ended ? <div className="note ok mt12"><b>Session saved.</b>&nbsp;Fluency {fluency}. <button className="btn btn-sm" style={{ marginLeft: 8 }} onClick={() => begin(sc)}>New session</button></div> :
          <div className="row mt12" style={{ gap: 12 }}>
            <button className={'mic' + (stt.listening ? ' on' : '')} aria-label={stt.listening ? 'Stop' : 'Speak'} onClick={() => (stt.listening ? stt.stop() : (stopSpeaking(), stt.start((t, c) => send(t, c))))} disabled={busy || !stt.supported} title={stt.supported ? 'Tap to speak, tap again to send' : 'Voice not supported'}>{stt.listening ? <Square size={22} /> : <Mic size={24} />}</button>
            <form className="row flex1" onSubmit={(e) => { e.preventDefault(); send(text); }}><input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={stt.supported ? 'Tap the mic and speak, or type here…' : 'Type your reply…'} disabled={busy} /><button className="btn btn-primary" disabled={busy || !text.trim()} aria-label="Send"><Send size={16} /></button></form>
          </div>}
      </div>
      <div className="stack">
        <div className="card" style={{ textAlign: 'center' }}><div className="small bold muted">SESSION FLUENCY</div><div style={{ display: 'grid', placeItems: 'center', marginTop: 10 }}><Ring value={fluency} size={130} label={fluency || '—'} sub="/ 100" /></div><div className="grid g2 mt16" style={{ textAlign: 'left' }}><div><div className="tiny muted bold">YOUR TURNS</div><div className="bold" style={{ fontSize: 20 }}>{userTurns.length}</div></div><div><div className="tiny muted bold">CORRECTIONS</div><div className="bold" style={{ fontSize: 20 }}>{userTurns.filter((t) => t.fix).length}</div></div></div><button className="btn btn-primary btn-sm mt16" style={{ width: '100%' }} onClick={finish} disabled={userTurns.length < 2 || ended}><CheckCircle2 size={14} />Save session</button><p className="tiny muted mt8">Fluency = grammar score (60%) + answer length (20%) + speech clarity (20%).</p></div>
        <div className="card"><div className="card-head"><h3><Sparkles size={16} />Tips</h3></div><ul className="ticks small"><li>Answer in 2–3 full sentences, not single words.</li><li>Read the “More natural” line aloud once — repetition builds fluency.</li><li>Speak at a steady pace; clear speech raises clarity.</li><li>Practise 10 minutes daily to keep your <Phone size={11} /> speaking streak.</li></ul></div>
      </div>
    </div>
  );
}

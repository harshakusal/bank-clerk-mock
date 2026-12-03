import { useState } from 'react';
import { Mail, Briefcase, Users, MessageCircle, Mic, Square, Sparkles, Copy, Volume2 } from 'lucide-react';
import { useApp } from '../ctx';
import { addSkill } from '../store';
import { EMAIL_GUIDE, INTERVIEW, GD_TIPS, PHRASES } from '../content/comm';
import { chat, extractJSON } from '../ai';
import { useSTT, speak } from '../speech';
import { Note } from '../ui/kit';

type Tab = 'interview' | 'email' | 'gd' | 'spoken';
export default function Communication() {
  const [tab, setTab] = useState<Tab>('interview');
  return (
    <div className="stack">
      <div className="page-head" style={{ marginBottom: 0 }}><div><h1>Communication skills</h1><p>Practical, exam- and job-focused: interview answers, professional emails, group discussions and everyday spoken English.</p></div><a className="btn btn-primary" href="#/tutor"><Mic size={16} />Practise speaking with AI</a></div>
      <div className="tabs">{([['interview', 'Interview answers', <Briefcase key="b" size={15} />], ['email', 'Email writing', <Mail key="m" size={15} />], ['gd', 'Group discussion', <Users key="u" size={15} />], ['spoken', 'Spoken English', <MessageCircle key="c" size={15} />]] as [Tab, string, React.ReactNode][]).map(([k, l, ic]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{ic}{l}</button>)}</div>
      {tab === 'interview' && <Interview />}
      {tab === 'email' && <div className="grid g3" style={{ alignItems: 'start' }}><div className="card"><div className="card-head"><h3>Structure</h3></div><ol className="small" style={{ paddingLeft: 18, lineHeight: 1.8 }}>{EMAIL_GUIDE.structure.map((s) => <li key={s}>{s}</li>)}</ol><a className="btn btn-soft btn-sm mt12" href="#/skills/writing">Write an email with AI feedback</a></div><div className="span2 stack">{EMAIL_GUIDE.samples.map((s) => <div key={s.title} className="card"><div className="card-head"><h3>{s.title}</h3><button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard?.writeText(s.body)}><Copy size={14} />Copy</button></div><pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: 14, margin: 0, lineHeight: 1.65 }}>{s.body}</pre></div>)}</div></div>}
      {tab === 'gd' && <div className="grid g2"><div className="card"><div className="card-head"><h3>GD rules that get you selected</h3></div><ul className="ticks small">{GD_TIPS.map((t) => <li key={t}>{t}</li>)}</ul></div><div className="card"><div className="card-head"><h3>Practice topics</h3></div><div className="row wrap" style={{ gap: 6 }}>{['Work from home: future of work?', 'Is AI a threat to jobs?', 'Cashless economy in rural India', 'Should voting be compulsory?', 'Social media and mental health', 'Electric vehicles in India', 'Online vs offline education'].map((t) => <span key={t} className="chip">{t}</span>)}</div><p className="small muted mt12">Pick a topic, speak for 2 minutes with 3 points + example + conclusion, or try the GD role-play in the AI tutor.</p><a className="btn btn-soft btn-sm mt12" href="#/tutor">GD role-play with AI</a></div></div>}
      {tab === 'spoken' && <div className="grid g2">{PHRASES.map((p) => <div key={p.situation} className="card"><div className="card-head"><h3>{p.situation}</h3></div><div className="col" style={{ gap: 6 }}>{p.items.map((i) => <div key={i} className="row small between" style={{ padding: '6px 10px', background: 'var(--surface-2)', borderRadius: 10 }}><span>{i}</span><button className="btn btn-ghost btn-icon" style={{ padding: 4 }} onClick={() => speak(i.replace(/[“”]/g, ''))} aria-label="Listen"><Volume2 size={14} /></button></div>)}</div></div>)}</div>}
    </div>
  );
}

function Interview() {
  const { user, toast } = useApp(); const [i, setI] = useState(0); const q = INTERVIEW[i]; const [ans, setAns] = useState(''); const [fb, setFb] = useState<{ score: number; good: string[]; improve: string[]; model: string } | null>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [show, setShow] = useState(false);
  const stt = useSTT();
  async function review() {
    if (ans.trim().split(/\s+/).length < 15) { setErr('Give a fuller answer (at least 15 words).'); return; } setBusy(true); setErr('');
    try { const r = await chat([{ role: 'system', content: 'You are an interview coach in India. Output ONLY JSON.' }, { role: 'user', content: `Question: ${q.q}\nCandidate answer: """${ans.slice(0, 3000)}"""\nReturn {"score":0-10,"good":["..."],"improve":["specific"],"model":"an improved version of THEIR answer, same facts, 80-120 words"}` }], { json: true });
      const j = extractJSON<{ score: number; good: string[]; improve: string[]; model: string }>(r); setFb({ score: Math.max(0, Math.min(10, +j.score || 0)), good: (j.good || []).slice(0, 4), improve: (j.improve || []).slice(0, 4), model: String(j.model || '') }); addSkill(user.id, 'comm', { at: new Date().toISOString(), score: Math.round((+j.score || 0) * 10), detail: { q: q.q } }); toast('Feedback ready'); }
    catch (e) { setErr((e as Error).message + ' Compare with the sample answer meanwhile.'); } finally { setBusy(false); }
  }
  return (
    <div className="grid g3" style={{ alignItems: 'start' }}>
      <div className="card"><div className="card-head"><h3>Questions</h3></div><div className="col" style={{ gap: 6 }}>{INTERVIEW.map((x, k) => <button key={x.q} className={'chip' + (k === i ? ' on' : '')} style={{ justifyContent: 'flex-start', borderRadius: 12, textAlign: 'left' }} onClick={() => { setI(k); setAns(''); setFb(null); setShow(false); }}>{x.q}</button>)}</div></div>
      <div className="card span2">
        <h2 style={{ fontSize: 20 }}>{q.q}</h2>
        <div className="note mt12 small"><div><b>Tip:</b> {q.tip}<div className="mt8"><b>Framework:</b> {q.frame}</div></div></div>
        <textarea className="input mt16" rows={6} value={stt.listening ? stt.interim : ans} onChange={(e) => setAns(e.target.value)} placeholder="Type or speak your answer…" />
        <div className="row wrap mt12"><button className={'btn ' + (stt.listening ? 'btn-danger' : '')} disabled={!stt.supported} onClick={() => (stt.listening ? stt.stop() : stt.start((t) => setAns((a) => (a ? a + ' ' : '') + t)))}>{stt.listening ? <><Square size={14} />Stop</> : <><Mic size={14} />Speak answer</>}</button><button className="btn btn-primary" onClick={review} disabled={busy}><Sparkles size={15} />{busy ? 'Reviewing…' : 'AI feedback'}</button><button className="btn btn-ghost" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'} sample answer</button></div>
        {stt.error && <Note kind="warn" style={{ marginTop: 10 }}>{stt.error}</Note>}
        {err && <Note kind="warn" style={{ marginTop: 10 }}>{err}</Note>}
        {show && <div className="method mt16"><div className="tiny bold muted">SAMPLE ANSWER</div><p className="small mt8">{q.sample}</p></div>}
        {fb && <div className="card mt16 fade" style={{ background: 'var(--grad-soft), var(--surface)', boxShadow: 'none' }}><div className="row"><div className="v grad-text" style={{ fontFamily: 'var(--display)', fontSize: 32, fontWeight: 800 }}>{fb.score}/10</div></div><div className="grid g2 mt12"><div><div className="small bold" style={{ color: 'var(--ok)' }}>What worked</div><ul className="ticks small">{fb.good.map((g) => <li key={g}>{g}</li>)}</ul></div><div><div className="small bold" style={{ color: '#b45309' }}>Improve</div><ul className="ticks small">{fb.improve.map((g) => <li key={g}>{g}</li>)}</ul></div></div>{fb.model && <div className="method mt12"><div className="tiny bold muted">YOUR ANSWER, IMPROVED</div><p className="small mt8">{fb.model}</p></div>}</div>}
      </div>
    </div>
  );
}

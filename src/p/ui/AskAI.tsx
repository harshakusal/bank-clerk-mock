import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Sparkles, X, Send, RotateCcw, Trash2, Square, AlertTriangle, Eye } from 'lucide-react';
import { chat, extractJSON, validateAIQuestions, verifyAIQuestions, AIError, lastProvider, type Msg } from '../ai';
import { getPage, getQ, setQCtx, subscribe, type QCtx } from '../aictx';
import { coachData, coachSummary } from '../coach';
import type { Q } from '../core';
import Md from './Md';
import { requireAccount } from './Gate';

interface Item { id: string; role: 'user' | 'assistant'; text: string; err?: boolean; retry?: Req; mcq?: Q; via?: string }
interface Req { kind: string; label: string; prompt?: string }
const L = 'ABCDE';
const SYS = `You are PrepNova's friendly AI tutor for Indian competitive exams (banking, SSC, railways, UPSC, state PSC, GATE, JEE, NEET, boards and more).
Rules: explain in simple, short steps a school student can follow; use small examples; use ₹ and Indian context where natural.
Be honest: if you are not sure of a fact, say so clearly instead of guessing. Never invent current-affairs facts, dates, cut-offs or official notifications.
When a question with an answer key is given, explain why the key is right and why the student's choice is wrong. If you believe the key itself is wrong, say so plainly and explain.
Keep answers under 250 words unless asked for a plan. Use "-" bullets or "1." steps. No tables.`;

const qText = (c: QCtx) => {
  const q = c.q; const u = c.user;
  return [`Question (${q.topic}${q.sub && q.sub !== q.topic ? ' › ' + q.sub : ''}):`, q.passage ? `Passage: ${q.passage.slice(0, 1500)}` : '', q.q, ...q.opts.map((o, i) => `${L[i]}) ${o}`),
    `Answer key: ${L[q.ans]}) ${q.opts[q.ans]}`, u == null ? 'Student did not answer.' : u === q.ans ? `Student answered ${L[u]} (correct).` : `Student answered ${L[u]}) ${q.opts[u]} (wrong).`,
    q.exp?.length ? `Book explanation: ${q.exp.join(' ').slice(0, 900)}` : '', q.src === 'ai' ? 'Note: this question was AI-generated; double-check the key.' : ''].filter(Boolean).join('\n');
};
const newId = () => Math.random().toString(36).slice(2, 10);

export default function AskAI({ uid, goal, hideFab }: { uid: string; goal?: string; hideFab?: boolean }) {
  const key = `lp.u.${uid}.aichat`;
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Item[]>(() => { try { return (JSON.parse(localStorage.getItem(key) || '[]') as Item[]).slice(-60); } catch { return []; } });
  const [input, setInput] = useState(''); const [busy, setBusy] = useState(''); const [secs, setSecs] = useState(0); const [reveal, setReveal] = useState<Record<string, number | null>>({});
  const ctl = useRef<AbortController | null>(null); const listRef = useRef<HTMLDivElement>(null); const pending = useRef<{ prompt?: string; action?: string } | null>(null);
  const snap = useSyncExternalStore(subscribe, () => `${getPage().route}|${getPage().label}|${getQ()?.q.id ?? ''}|${getQ()?.user ?? ''}`);
  const page = getPage(); const qc = getQ();
  void snap;

  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(items.slice(-60).map(({ retry, ...x }) => x))); } catch { /* full */ } }, [items, key]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [items, busy, open]);
  useEffect(() => { if (!busy) return; setSecs(0); const t = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(t); }, [busy]);
  useEffect(() => { const h = (e: Event) => { setOpen(true); const d = (e as CustomEvent).detail || {}; if (d.prompt || d.action) pending.current = d; }; window.addEventListener('pn-ask-ai', h); return () => window.removeEventListener('pn-ask-ai', h); }, []);
  useEffect(() => { if (open && pending.current && !busy) { const d = pending.current; pending.current = null; if (d.action) run({ kind: d.action, label: ACTIONS.find((a) => a.kind === d.action)?.label || d.action, prompt: d.prompt }); else if (d.prompt) run({ kind: 'doubt', label: d.prompt, prompt: d.prompt }); } }); // eslint-disable-line
  useEffect(() => { if (!open) return; const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); }; addEventListener('keydown', esc); return () => removeEventListener('keydown', esc); }, [open]);

  const ctxLine = () => [`Student is on: ${page.label || page.route || 'home'}`, page.exam ? `Exam: ${page.exam}` : '', page.topic ? `Topic: ${page.topic}${page.subject ? ` (${page.subject})` : ''}` : ''].filter(Boolean).join('. ');
  const history = (): Msg[] => items.filter((x) => !x.err && !x.mcq).slice(-10).map((x) => ({ role: x.role, content: x.text.slice(0, 2000) }));
  const lastExplain = () => [...items].reverse().find((x) => x.role === 'assistant' && !x.err && !x.mcq)?.text;

  async function run(r: Req) {
    if (busy) return;
    const u: Item = { id: newId(), role: 'user', text: r.label };
    setItems((xs) => [...xs, u]); setBusy(r.kind === 'similar' ? 'Writing and checking a similar question…' : r.kind === 'plan' ? 'Making your plan…' : 'Thinking…');
    const c = new AbortController(); ctl.current = c;
    try {
      const qs = qc ? qText(qc) : '';
      if (r.kind === 'similar') {
        const base = qc ? qs : `Topic: ${page.topic || page.exam || 'general aptitude'}`;
        const text = await chat([{ role: 'system', content: 'You write exam MCQs. Output ONLY JSON. Exactly one correct option. Facts must be correct; for numbers, compute carefully.' }, { role: 'user', content: `${base}\n\nWrite ONE new multiple-choice question that tests the same concept with different numbers or facts, same difficulty. Return JSON: {"questions":[{"question":"...","options":["...","...","...","..."],"answer":0,"explanation":"short steps","topic":"..."}]}` }], { json: true, timeoutMs: 75000, signal: c.signal });
        const got = validateAIQuestions(extractJSON(text), qc?.q.subject || 'ai', qc?.q.topic || page.topic || 'Practice');
        if (!got.length) throw new AIError('The AI reply was not a valid question.', 'bad');
        const v = await verifyAIQuestions(got.slice(0, 1), c.signal);
        if (v && !v.kept.length) throw new AIError('The AI wrote a question but its answer failed our second check, so it is not shown. Please try again.', 'bad');
        const q = v ? v.kept[0] : got[0];
        setItems((xs) => [...xs, { id: newId(), role: 'assistant', text: `Similar question (${q.topic})`, mcq: q, via: lastProvider }]);
        return;
      }
      let prompt = r.prompt || '';
      if (r.kind === 'explain') prompt = `${qs}\n\nExplain this question step by step: the idea being tested, how to solve it, and why the key is correct${qc && qc.user != null && qc.user !== qc.q.ans ? ' and where my answer went wrong' : ''}.`;
      if (r.kind === 'simpler') prompt = `${qs}\n\nExplain this again much more simply, like to a 12-year-old, with one tiny everyday example. Short sentences.`;
      if (r.kind === 'telugu' || r.kind === 'hindi') { const lang = r.kind === 'telugu' ? 'Telugu (Telugu script)' : 'Hindi (Devanagari script)'; const prev = lastExplain(); prompt = `${qs || ''}\n\n${prev ? `Your previous explanation:\n${prev}\n\n` : ''}Explain ${qc ? 'this question and its solution' : prev ? 'the same thing' : 'the current topic'} in simple ${lang}. Keep numbers, formulas and technical terms in English where clearer.`; }
      if (r.kind === 'trick') prompt = `${qs || `Topic: ${page.topic || page.exam || ''}`}\n\nGive the fastest exam shortcut or trick for this (only if it is mathematically/factually valid). Show it on this question, then one line on when the trick does NOT work.`;
      if (r.kind === 'plan') { const cd = coachData(uid, goal); prompt = `My real data:\n${coachSummary(cd)}\n\nMake my study plan: first a plan for TODAY (time-boxed tasks), then the next 7 days (one line per day). Focus on weak topics; include one full mock per week${cd.daysLeft != null && cd.daysLeft <= 14 ? ' and more mocks because the exam is close' : ''}. If data is missing, say what to do first to get it. Do not invent scores.`; }
      if (r.kind === 'why') prompt = r.prompt || '';
      if (!prompt) prompt = r.label;
      const msgs: Msg[] = [{ role: 'system', content: SYS + '\n' + ctxLine() }, ...history(), { role: 'user', content: prompt }];
      const out = await chat(msgs, { timeoutMs: 60000, signal: c.signal });
      setItems((xs) => [...xs, { id: newId(), role: 'assistant', text: out, via: lastProvider }]);
    } catch (e) {
      const k = (e as AIError).kind;
      setItems((xs) => [...xs, { id: newId(), role: 'assistant', err: true, text: k === 'cancel' ? 'Stopped.' : (e as Error).message || 'AI request failed.', retry: k === 'cancel' ? undefined : r }]);
    } finally { setBusy(''); ctl.current = null; }
  }
  const retry = (it: Item) => { if (!it.retry) return; setItems((xs) => xs.filter((x) => x.id !== it.id)); const r = it.retry; setItems((xs) => { const i = [...xs].reverse().findIndex((x) => x.role === 'user'); if (i < 0) return xs; const at = xs.length - 1 - i; return xs.filter((_, j) => j !== at); }); setTimeout(() => run(r), 0); };
  const send = (e?: React.FormEvent) => { e?.preventDefault(); const t = input.trim(); if (!t || busy) return; setInput(''); run({ kind: 'doubt', label: t, prompt: qc ? `${qText(qc)}\n\nMy doubt: ${t}` : t }); };

  const ACTIONS: Req[] = [
    ...(qc ? [{ kind: 'explain', label: 'Explain this question' }] : []),
    { kind: 'simpler', label: 'Explain simpler' }, { kind: 'telugu', label: 'In Telugu' }, { kind: 'hindi', label: 'In Hindi' },
    { kind: 'similar', label: 'Give a similar question' }, { kind: 'trick', label: 'Shortcut trick' }, { kind: 'plan', label: 'Make my study plan' },
  ];
  const actions = qc ? ACTIONS : ACTIONS.filter((a) => a.kind !== 'simpler' || items.some((x) => x.role === 'assistant' && !x.err));

  return <>
    {!open && !hideFab && <button type="button" className="ai-fab" onClick={() => { if (requireAccount('The Ask AI tutor')) setOpen(true); }} aria-label="Ask AI tutor"><Sparkles size={20} /><span>Ask AI</span></button>}
    {open && <div className="ai-scrim" onClick={() => setOpen(false)} />}
    {open && <section className="ai-panel" role="dialog" aria-label="AI tutor" aria-modal="true">
      <header className="ai-head">
        <div className="ai-title"><span className="ai-dot"><Sparkles size={16} /></span><div><b>AI Tutor</b><div className="tiny muted">Free AI · can make mistakes — check important facts</div></div></div>
        <button type="button" className="btn btn-ghost btn-icon" title="Clear chat" aria-label="Clear chat" onClick={() => { if (confirm('Clear this chat history on this device?')) setItems([]); }}><Trash2 size={17} /></button>
        <button type="button" className="btn btn-ghost btn-icon" aria-label="Close tutor" onClick={() => setOpen(false)}><X size={19} /></button>
      </header>
      <div className="ai-ctx">
        {qc ? <div className="ai-chip"><span className="ai-chip-t">About: Q “{qc.q.q.replace(/\s+/g, ' ').slice(0, 70)}{qc.q.q.length > 70 ? '…' : ''}” · {qc.q.topic}{qc.user != null ? ` · your answer ${L[qc.user]}` : ''}</span><button type="button" aria-label="Stop using this question" onClick={() => setQCtx(null)}><X size={13} /></button></div>
          : <div className="ai-chip"><span className="ai-chip-t">Context: {page.label || 'PrepNova'}{page.exam ? ` · ${page.exam}` : ''}{page.topic ? ` · ${page.topic}` : ''}</span></div>}
      </div>
      <div className="ai-list" ref={listRef} aria-live="polite">
        {!items.length && <div className="ai-empty"><p className="bold">Hi! I'm your study helper.</p><p className="small muted">Ask any doubt, or tap a button below. Open a solution and tap <b>Ask AI about this</b> to get help on that exact question.</p></div>}
        {items.map((it) => <div key={it.id} className={'ai-msg ' + it.role + (it.err ? ' err' : '')}>
          {it.err ? <div className="row" style={{ alignItems: 'flex-start', gap: 8 }}><AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} /><div><div>{it.text}</div>{it.retry && <button type="button" className="btn btn-sm mt8" onClick={() => retry(it)}><RotateCcw size={14} />Retry</button>}</div></div>
            : it.mcq ? <McqCard q={it.mcq} pick={reveal[it.id]} onPick={(i) => setReveal((r) => ({ ...r, [it.id]: i }))} />
            : it.role === 'assistant' ? <Md text={it.text} /> : <div style={{ whiteSpace: 'pre-wrap' }}>{it.text}</div>}
          {it.via && !it.err && <div className="ai-via">via {it.via}</div>}
        </div>)}
        {busy && <div className="ai-msg assistant ai-busy"><span className="ai-spin" aria-hidden />{busy} <span className="muted">{secs}s</span><button type="button" className="btn btn-sm btn-ghost" onClick={() => ctl.current?.abort()}><Square size={12} />Stop</button></div>}
      </div>
      <div className="ai-actions" role="group" aria-label="Quick actions">{actions.map((a) => <button type="button" key={a.kind} className="ai-q" disabled={!!busy} onClick={() => run(a)}>{a.label}</button>)}</div>
      <form className="ai-input" onSubmit={send}>
        <textarea className="input" rows={1} value={input} placeholder={qc ? 'Ask a doubt about this question…' : 'Ask any doubt…'} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} aria-label="Your question" maxLength={2000} />
        <button className="btn btn-primary btn-icon" disabled={!input.trim() || !!busy} aria-label="Send"><Send size={17} /></button>
      </form>
    </section>}
  </>;
}

function McqCard({ q, pick, onPick }: { q: Q; pick?: number | null; onPick: (i: number) => void }) {
  const done = pick != null;
  return <div className="ai-mcq">
    <span className="badge b-ai">AI-generated — verify{q.aiv ? ' · double-checked' : ''}</span>
    <div className="bold mt8" style={{ whiteSpace: 'pre-wrap' }}>{q.q}</div>
    <div className="col mt8" style={{ gap: 6 }}>{q.opts.map((o, i) => <button type="button" key={i} disabled={done} className={'opt' + (done && i === q.ans ? ' right' : done && i === pick ? ' wrong' : '')} onClick={() => onPick(i)}><span className="k">{L[i]}</span><span>{o}</span></button>)}</div>
    {done ? <div className="small mt8"><b>{pick === q.ans ? 'Correct!' : `Answer: ${L[q.ans]}`}</b> {q.exp.join(' ')}</div> : <button type="button" className="btn btn-sm btn-ghost mt8" onClick={() => onPick(-1)}><Eye size={14} />Show answer</button>}
  </div>;
}

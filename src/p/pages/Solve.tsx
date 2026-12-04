import { useRef, useState } from 'react';
import { readText } from '../ocr';
import { track } from '../track';
import { Wand2, AlertTriangle, Info, CheckCircle2, Eraser, Lightbulb, WifiOff, Camera, ScanText } from 'lucide-react';
import { chat, extractJSON, providerLabel } from '../ai';
import Ways from '../ui/Ways';
import type { Way, WayKind } from '../methods';

interface SolveOut { problem_type?: string; methods?: { name?: string; kind?: string; time_seconds?: number; steps?: string[] }[]; fastest?: number | string; final_answer?: string; key_idea?: string }
const KINDS: WayKind[] = ['standard', 'shortcut', 'elimination', 'check', 'visual'];
const EXAMPLES = [
  'A shopkeeper marks a product 40% above cost and gives a 15% discount. What is his profit %?',
  'Train 240 m long crosses a pole in 12 s. How long will it take to cross a 360 m platform?',
  'Find the value: 37.98% of 1199.97 + 24.02 × 15.99 = ?\n(a) 840 (b) 790 (c) 880 (d) 920',
  'If A can do a work in 12 days and B in 18 days, in how many days can they finish it together?',
];
const SYS = `You are a friendly Indian competitive-exam maths/reasoning teacher. Solve the student's problem in SEVERAL different ways (2 to 5), in very simple language.
Use these method kinds where they genuinely apply: "standard" (conventional / formula), "shortcut" (trick / mental-math), "elimination" (use the options or approximate), "check" (digit-sum / unit-digit / plug-back verification), "visual" (diagram, table, number line).
Do not invent a method that does not work for this problem. Each step is one short sentence with the actual numbers. Double-check the arithmetic.
Reply ONLY with JSON: {"problem_type":"...","key_idea":"one line","methods":[{"name":"...","kind":"standard|shortcut|elimination|check|visual","time_seconds":30,"steps":["..."]}],"fastest":<index of the fastest/easiest method>,"final_answer":"..."}`;

export default function Solve({ initial = '' }: { initial?: string }) {
  const [text, setText] = useState(initial); const [busy, setBusy] = useState(false); const [err, setErr] = useState<{ msg: string; off?: boolean } | null>(null);
  const [ocr, setOcr] = useState<{ pct: number; stage: string; thumb: string; done?: boolean; conf?: number } | null>(null); const fileRef = useRef<HTMLInputElement>(null);
  async function fromImage(f: File) {
    setErr(null); setRes(null); const thumb = URL.createObjectURL(f); setOcr({ pct: 1, stage: 'Starting', thumb });
    try {
      const { text: t, confidence } = await readText(f, (pct, stage) => setOcr((o) => (o ? { ...o, pct, stage } : o)));
      if (t.replace(/\s/g, '').length < 6) throw new Error('No readable text found. Use a clear, well-lit photo of a printed question, or type it.');
      setText(t); setOcr({ pct: 100, stage: 'Done', thumb, done: true, conf: confidence });
    } catch (e) { setOcr(null); URL.revokeObjectURL(thumb); setErr({ msg: (e as Error).message || 'Could not read the image.', off: typeof navigator !== 'undefined' && navigator.onLine === false }); }
  }
  const [res, setRes] = useState<{ ways: Way[]; type: string; answer: string; idea: string } | null>(null);
  async function solve() {
    const p = text.trim(); if (p.length < 8) { setErr({ msg: 'Type or paste the full question first (with options if it has them).' }); return; }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) { setErr({ msg: 'You are offline. "Solve my problem" needs the internet because the AI runs online. Meanwhile, every question in Learn and in your reports already shows several ways to solve it, offline.', off: true }); return; }
    track('solve_use', { src: ocr?.done ? 'photo' : 'text' });
    setBusy(true); setErr(null); setRes(null);
    try {
      const raw = await chat([{ role: 'system', content: SYS }, { role: 'user', content: p.slice(0, 3000) }], { json: true, timeoutMs: 60000, retries: 1, temperature: 0.2 });
      const j = extractJSON<SolveOut>(raw);
      const ways: Way[] = (j.methods || []).filter((m) => m && Array.isArray(m.steps) && m.steps.length).slice(0, 6).map((m) => ({
        name: String(m.name || 'Method').slice(0, 60), kind: (KINDS.includes(m.kind as WayKind) ? m.kind : 'standard') as WayKind,
        steps: m.steps!.map((s) => String(s)).filter(Boolean).slice(0, 12), secs: Math.max(5, Math.min(600, Math.round(Number(m.time_seconds) || 45))),
      }));
      if (!ways.length) throw new Error('The AI did not return a usable solution.');
      let fi = typeof j.fastest === 'number' ? j.fastest : parseInt(String(j.fastest ?? ''), 10);
      if (!(fi >= 0 && fi < ways.length)) fi = ways.reduce((b, w, k) => (w.secs < ways[b].secs ? k : b), 0);
      if (ways.length > 1) ways[fi].fastest = true;
      setRes({ ways, type: String(j.problem_type || ''), answer: String(j.final_answer || ''), idea: String(j.key_idea || '') });
    } catch (e) {
      const m = (e as Error).message || '';
      setErr({ msg: `${m.includes('JSON') ? 'The AI reply could not be read.' : m} Please try again in a moment. If it keeps failing, add your own free Gemini key in Settings for a more reliable AI.` });
    } finally { setBusy(false); }
  }
  return (
    <div className="stack">
      <div className="page-head"><div><h1><Wand2 size={26} color="#8b5cf6" /> Solve my problem</h1><p className="muted">Type, paste or snap a photo of any maths, reasoning or aptitude question. The AI shows every way to solve it, marks the fastest, and explains each step simply.</p></div></div>
      <div className="card">
        <label className="small muted" htmlFor="solve-q">Your question (include the options if it is an MCQ)</label>
        <textarea id="solve-q" className="input" rows={6} value={text} onChange={(e) => setText(e.target.value)} onPaste={(e) => { const it = Array.from(e.clipboardData.items).find((x) => x.type.startsWith('image/')); const f = it?.getAsFile(); if (f) { e.preventDefault(); fromImage(f); } }} placeholder="e.g. A sum doubles in 8 years at simple interest. In how many years will it become 4 times?" style={{ width: '100%', marginTop: 6, resize: 'vertical' }} />
        <div className="row wrap" style={{ gap: 8, marginTop: 10 }}>
          <button className="btn btn-primary" onClick={solve} disabled={busy}>{busy ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <Wand2 size={16} />}{busy ? 'Solving…' : 'Show me all the ways'}</button>
          <button className="btn" onClick={() => fileRef.current?.click()} disabled={busy || (!!ocr && !ocr.done)}><Camera size={16} />Photo of question</button>
          <input ref={fileRef} type="file" accept="image/*" hidden data-testid="solve-file" onChange={(e) => { const f = e.target.files?.[0]; if (f) fromImage(f); e.target.value = ''; }} />
          {text && <button className="btn btn-ghost" onClick={() => { setText(''); setRes(null); setErr(null); setOcr(null); }}><Eraser size={16} />Clear</button>}
          <span className="tiny muted" style={{ marginLeft: 'auto' }}>AI: {providerLabel()}</span>
        </div>
        {ocr && <div className="solve-ocr"><img src={ocr.thumb} alt="Your photo" />
          <div className="flex1">{ocr.done ? <><div className="small bold"><ScanText size={14} /> Text read from your photo{ocr.conf != null ? ` · ${ocr.conf}% sure` : ''}</div><div className="tiny muted">Check the box above and fix any misread numbers or symbols, then tap “Show me all the ways”.</div></> :
            <><div className="small bold">{ocr.stage}… {ocr.pct}%</div><div className="solve-bar"><i style={{ width: ocr.pct + '%' }} /></div><div className="tiny muted">Read on your phone — the photo is not uploaded.</div></>}</div></div>}
        {!text && <div className="solve-ex"><span className="tiny muted">Try an example:</span>{EXAMPLES.map((x) => <button key={x} className="chip" onClick={() => setText(x)}>{x.split('\n')[0].slice(0, 58)}…</button>)}</div>}
      </div>
      {busy && <div className="card"><div className="row" style={{ gap: 10 }}><span className="spinner" /><span className="muted">Working out the methods… the free AI can take 10–40 seconds.</span></div></div>}
      {err && <div className="card note-warn" role="alert"><div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>{err.off ? <WifiOff size={20} /> : <AlertTriangle size={20} />}<div>{err.msg}</div></div></div>}
      {res && <div className="card solve-res">
        <div className="row wrap" style={{ gap: 8, marginBottom: 10 }}>{res.type && <span className="badge">{res.type}</span>}</div>
        {res.answer && <div className="solve-ans"><CheckCircle2 size={20} /><div><div className="tiny muted">Final answer</div><b>{res.answer}</b></div></div>}
        {res.idea && <p className="small"><Lightbulb size={14} color="#f59e0b" /> <b>Key idea:</b> {res.idea}</p>}
        <Ways ways={res.ways} startFastest />
        <p className="tiny muted" style={{ marginTop: 10 }}><Info size={12} /> AI-generated. It is usually right but can make mistakes — check the answer with one of the other methods.</p>
      </div>}
    </div>
  );
}

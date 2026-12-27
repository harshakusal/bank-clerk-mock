import { useRef, useState } from 'react';
import { Camera, ImagePlus, ClipboardPaste, Sparkles, Zap, ListOrdered, AlertTriangle, Lightbulb, X, CheckCircle2, XCircle } from 'lucide-react';
import { aiDoubt, compressImage, prefLang, setPrefLang, type Doubt as D, type Lang } from '../cloud';
import LangSwitch from '../ui/LangSwitch';
import type { Q } from '../core';

/** Snap / paste doubt solver: a photo of a textbook or previous-year question (Gemini vision) and/or typed text. */
export default function Doubt() {
  const [text, setText] = useState(() => { const q = location.hash.split('?')[1]; return q ? new URLSearchParams(q).get('q') || '' : ''; }); const [img, setImg] = useState<string | null>(null); const [lang, setLang] = useState<Lang>(prefLang());
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [out, setOut] = useState<D | null>(null);
  const cam = useRef<HTMLInputElement>(null); const gal = useRef<HTMLInputElement>(null);
  async function onFile(f?: File | null) { if (!f) return; if (!f.type.startsWith('image/')) { setErr('Please choose a photo (JPG or PNG).'); return; } try { setErr(''); setImg(await compressImage(f)); } catch (e) { setErr((e as Error).message); } }
  async function onPaste(e: React.ClipboardEvent) { const it = Array.from(e.clipboardData.items).find((i) => i.type.startsWith('image/')); if (it) { e.preventDefault(); await onFile(it.getAsFile()); } }
  async function solve() {
    if (!text.trim() && !img) { setErr('Type or paste your question, or add a photo of it.'); return; }
    setBusy(true); setErr(''); setOut(null);
    try { setOut(await aiDoubt(text.trim(), img, lang)); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  return (
    <div className="stack" onPaste={onPaste}>
      <div className="page-head"><div><h1 className="row" style={{ gap: 10 }}><Camera size={24} color="var(--primary)" />Snap & ask a doubt</h1><p>Take a photo of any question from your book or a previous paper, or paste it. Get the 30-second shortcut, full steps and 2 practice questions.</p></div></div>
      <div className="card stack" style={{ gap: 12 }}>
        <div className="row wrap" style={{ gap: 8 }}>
          <button type="button" className="btn btn-soft" onClick={() => cam.current?.click()}><Camera size={16} />Take photo</button>
          <button type="button" className="btn" onClick={() => gal.current?.click()}><ImagePlus size={16} />Upload image</button>
          <span className="tiny muted row" style={{ gap: 4 }}><ClipboardPaste size={13} />or paste a screenshot (Ctrl+V)</span>
          <input ref={cam} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
          <input ref={gal} type="file" accept="image/*" hidden onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        {img && <div className="doubt-img"><img src={img} alt="Your question" /><button type="button" className="btn btn-icon btn-sm" aria-label="Remove photo" onClick={() => setImg(null)}><X size={15} /></button></div>}
        <textarea className="input" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={img ? 'Optional: add what you did not understand…' : 'Type or paste the question with its options…'} maxLength={4000} />
        <div className="row between wrap" style={{ gap: 8 }}>
          <LangSwitch value={lang} onChange={(l) => { setLang(l); setPrefLang(l); }} />
          <button className="btn btn-primary" disabled={busy} onClick={() => void solve()}>{busy ? <><div className="spinner" style={{ width: 16, height: 16, borderTopColor: '#fff' }} />Solving…</> : <><Sparkles size={16} />Solve my doubt</>}</button>
        </div>
        {err && <div className="note warn small"><AlertTriangle size={16} /><div>{err}</div></div>}
      </div>
      {out && <div className="stack fade" lang={lang}>
        <div className="card stack" style={{ gap: 10 }}>
          {out.question_read && <div className="small muted"><b>Question:</b> {out.question_read}</div>}
          <div className="doubt-ans"><CheckCircle2 size={18} color="var(--ok)" /><div><b>Answer:</b> {out.answer}</div></div>
          <div className="tutor-short"><Zap size={18} color="#f59e0b" /><div><b>Shortcut:</b> {out.shortcut_trick}</div></div>
          <div><div className="bold small row" style={{ gap: 6 }}><ListOrdered size={15} />Step-by-step</div><ol className="tutor-steps">{out.step_by_step.map((s, i) => <li key={i}>{s}</li>)}</ol></div>
          {out.common_trap && <div className="note warn small"><AlertTriangle size={16} /><div><b>Common trap:</b> {out.common_trap}</div></div>}
          {out.takeaway && <div className="note ok small"><Lightbulb size={16} /><div><b>Remember:</b> {out.takeaway}</div></div>}
          <div className="tiny muted">{out.topic} · {out.cached ? 'saved answer, no AI use' : `AI helps today: ${out.quota.used}/${out.quota.limit}`} · AI can make mistakes — check with your book.</div>
        </div>
        {out.similar_questions.length > 0 && <div className="card"><h3>Try 2 similar questions</h3><div className="stack mt12">{out.similar_questions.map((q, i) => <Practice key={q.id} q={q} n={i + 1} />)}</div></div>}
      </div>}
    </div>
  );
}
function Practice({ q, n }: { q: Q; n: number }) {
  const [pick, setPick] = useState<number | null>(null);
  return <div className="doubt-q"><div className="bold small">Q{n}. {q.q}</div><div className="stack mt8" style={{ gap: 6 }}>{q.opts.map((o, i) => { const st = pick == null ? '' : i === q.ans ? ' ok' : i === pick ? ' bad' : ''; return <button key={i} type="button" className={'opt-btn' + st} disabled={pick != null} onClick={() => setPick(i)}><b>{'ABCDE'[i]}</b><span className="flex1">{o}</span>{pick != null && i === q.ans && <CheckCircle2 size={16} />}{pick === i && i !== q.ans && <XCircle size={16} />}</button>; })}</div>
    {pick != null && <div className="note small mt8"><Lightbulb size={16} /><div>{q.exp.join(' ')}{q.tip ? <><br /><b>Shortcut:</b> {q.tip}</> : null}</div></div>}</div>;
}

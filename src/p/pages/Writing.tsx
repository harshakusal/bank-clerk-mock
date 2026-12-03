import { useEffect, useState } from 'react';
import { PenLine, Sparkles, Timer, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';
import { useApp } from '../ctx';
import { addSkill } from '../store';
import { WRITING_PROMPTS } from '../content/passages';
import { chat, extractJSON, providerLabel } from '../ai';
import { Note, Spinner, Bar } from '../ui/kit';
import { clock } from '../analysis';

interface FB { score: number; summary: string; strengths: string[]; improvements: string[]; fixes: { original: string; corrected: string }[]; improved_opening?: string }
const TARGET: Record<string, [number, number]> = { 'Essay (UPSC)': [1000, 90], 'GS answer (150 words)': [150, 10], 'GS answer (250 words)': [250, 15], 'WAT (200 words)': [200, 20], 'Technical answer': [200, 20], Essay: [250, 30], 'Formal letter': [150, 20], 'Informal letter': [150, 20], Email: [120, 15], 'Précis': [100, 20] };

export default function Writing({ only, embedded }: { only?: string[]; embedded?: boolean } = {}) {
  const { user, toast } = useApp(); const all = Object.keys(WRITING_PROMPTS).filter((t) => !['Essay (UPSC)', 'GS answer (150 words)', 'GS answer (250 words)', 'WAT (200 words)', 'Technical answer'].includes(t) || only); const types = only?.length ? only.filter((t) => WRITING_PROMPTS[t]) : all; const [type, setType] = useState(types[0]); const [pi, setPi] = useState(0); const prompt = WRITING_PROMPTS[type][pi % WRITING_PROMPTS[type].length];
  const [text, setText] = useState(''); const [start, setStart] = useState<number | null>(null); const [now, setNow] = useState(Date.now()); const [fb, setFb] = useState<FB | null>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const [target, mins] = TARGET[type];
  useEffect(() => { if (!start) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [start]);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0; const sentences = text.split(/[.!?]+\s/).filter((s) => s.trim()).length; const paras = text.split(/\n\s*\n/).filter((s) => s.trim()).length;
  const elapsed = start ? (now - start) / 1000 : 0; const left = mins * 60 - elapsed;
  const freq = Object.entries(text.toLowerCase().match(/\b[a-z]{5,}\b/g)?.reduce((m, w) => ((m[w] = (m[w] || 0) + 1), m), {} as Record<string, number>) || {}).filter(([, n]) => n >= 4).map(([w]) => w);
  const local = [words < target * 0.8 ? `Too short: ${words}/${target} words.` : words > target * 1.4 ? `Too long: ${words} words for a ${target}-word task.` : `Length is good (${words} words).`, paras < 3 && type !== 'Précis' ? 'Use at least 3 paragraphs: introduction, body, conclusion.' : 'Paragraphing looks fine.', sentences && words / sentences > 28 ? 'Some sentences are long; split them for clarity.' : 'Sentence length is readable.', freq.length ? `Repeated words: ${freq.slice(0, 4).join(', ')} — try synonyms.` : 'Good word variety.'];
  async function review() {
    if (words < 30) { setErr('Write at least 30 words first.'); return; } setBusy(true); setErr('');
    try {
      const r = await chat([{ role: 'system', content: 'You are an examiner for Indian competitive exams (descriptive English: essays, letters, emails, précis). Be encouraging but honest. Output ONLY JSON.' }, { role: 'user', content: `Task type: ${type}. Prompt: ${prompt}. Target ~${target} words.\nCandidate's answer:\n"""${text.slice(0, 6000)}"""\nReturn JSON {"score": 0-10 number, "summary": "2 sentences", "strengths": ["..."], "improvements": ["specific, actionable"], "fixes": [{"original": "exact phrase from the text", "corrected": "corrected phrase"}], "improved_opening": "a better first sentence"}. Max 6 fixes.` }], { json: true, timeoutMs: 90000 });
      const j = extractJSON<FB>(r); const f: FB = { score: Math.max(0, Math.min(10, Number(j.score) || 0)), summary: String(j.summary || ''), strengths: (j.strengths || []).map(String).slice(0, 5), improvements: (j.improvements || []).map(String).slice(0, 6), fixes: (j.fixes || []).filter((x) => x?.original && x?.corrected).slice(0, 6), improved_opening: j.improved_opening };
      setFb(f); addSkill(user.id, 'writing', { at: new Date().toISOString(), score: Math.round(f.score * 10), detail: { type, words } }); toast('Feedback ready');
    } catch (e) { setErr((e as Error).message + ' The offline checks on the right still apply.'); } finally { setBusy(false); }
  }
  return (
    <div className="stack">
      {!embedded && <div className="page-head" style={{ marginBottom: 0 }}><div><h1>Writing practice</h1><p>Write against the clock. Get AI feedback.</p></div></div>}
      <div className="row wrap" style={{ gap: 8 }}>{types.map((t) => <span key={t} className={'chip' + (t === type ? ' on' : '')} onClick={() => { setType(t); setPi(0); setFb(null); }}>{t}</span>)}</div>
      <div className="grid g3" style={{ alignItems: 'start' }}>
        <div className="card span2">
          <div className="card-head"><h3><PenLine size={18} />{type}</h3><button className="btn btn-ghost btn-sm" onClick={() => { setPi(pi + 1); setFb(null); }}><RefreshCw size={14} />Another topic</button></div>
          <div className="note" style={{ fontSize: 15 }}><div><b>Task:</b> {prompt}<div className="tiny muted mt8">Target about {target} words · suggested time {mins} minutes</div></div></div>
          <textarea className="input mt16" rows={14} value={text} onChange={(e) => { if (!start) setStart(Date.now()); setText(e.target.value); }} placeholder="Start writing — the timer starts with your first word." spellCheck />
          <div className="row wrap between mt12"><div className="row small"><span className="badge b-pri">{words} words</span><span className="badge">{paras} paragraphs</span><span className={'badge ' + (left < 0 ? 'b-bad' : '')}><Timer size={11} />{start ? (left >= 0 ? clock(left) + ' left' : clock(-left) + ' over') : `${mins}:00`}</span></div><button className="btn btn-primary" onClick={review} disabled={busy}><Sparkles size={16} />{busy ? 'Reviewing…' : 'Get AI feedback'}</button></div>
          <div className="mt8"><Bar value={(words / target) * 100} h={5} /></div>
          {err && <Note kind="warn" style={{ marginTop: 12 }}>{err}</Note>}
          {busy && <Spinner label="The AI examiner is reading your answer…" />}
        </div>
        <div className="card"><div className="card-head"><h3>Quick checks</h3><span className="tiny muted">offline</span></div><ul className="ticks small">{local.map((l) => <li key={l}>{l}</li>)}</ul><div className="divider" /><div className="tiny muted">AI: {providerLabel()}. Your text is sent only when you press “Get AI feedback”.</div></div>
      </div>
      {fb && <div className="card fade" style={{ background: 'var(--grad-soft), var(--surface)' }}>
        <div className="row wrap" style={{ gap: 20 }}><div className="kpi"><div><div className="v grad-text" style={{ fontSize: 40 }}>{fb.score}/10</div><div className="l">AI score</div></div></div><p className="flex1" style={{ minWidth: 240 }}>{fb.summary}</p></div>
        <div className="grid g2 mt16"><div><div className="bold small mb8" style={{ color: 'var(--ok)' }}><CheckCircle2 size={14} /> Strengths</div><ul className="ticks small">{fb.strengths.map((s) => <li key={s}>{s}</li>)}</ul></div><div><div className="bold small mb8" style={{ color: '#b45309' }}><AlertTriangle size={14} /> Improve</div><ul className="ticks small">{fb.improvements.map((s) => <li key={s}>{s}</li>)}</ul></div></div>
        {fb.fixes.length > 0 && <><div className="bold small mt16 mb8">Corrections</div><div className="col" style={{ gap: 6 }}>{fb.fixes.map((f, i) => <div key={i} className="small row wrap"><s style={{ color: 'var(--bad)' }}>{f.original}</s>→<b style={{ color: 'var(--ok)' }}>{f.corrected}</b></div>)}</div></>}
        {fb.improved_opening && <div className="method mt16"><div className="tiny bold muted">STRONGER OPENING</div><div className="small mt8">{fb.improved_opening}</div></div>}
      </div>}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Play, Zap, ExternalLink, CheckCircle2, Circle, MessageSquare, Mic, MicOff, Send, Sparkles, Users, Dumbbell, FileCheck2, Route, PenLine, ListChecks, BookOpen, AlertTriangle, Volume2, ChevronDown } from 'lucide-react';
import { JOURNEYS, journeyFor, journeyById, stageOf, examExists, INTERVIEW, GD_TIPS, PHYSICAL, COUNSELLING, DOCS, type Stage, type Preset, type Journey as J } from '../journeys';
import { examById, totalQs } from '../exams';
import { useLaunch, specFromExam } from '../launch';
import { chat, extractJSON, providerLabel, type Msg } from '../ai';
import { useSTT, speak } from '../speech';
import { Note, Spinner } from '../ui/kit';
import Writing from './Writing';

const KIND_ICON = { mock: ListChecks, descriptive: PenLine, interview: MessageSquare, gd: Users, physical: Dumbbell, skill: Zap, counselling: Route, docs: FileCheck2, revision: BookOpen } as const;

export function JourneyStepper({ j, active, onPick, hrefBase }: { j: J; active: number; onPick?: (i: number) => void; hrefBase?: string }) {
  return (
    <div className="jr-steps" role="tablist">{j.stages.map((s, i) => { const Ic = KIND_ICON[s.kind]; const inner = <><span className="jr-num">{i + 1}</span><span className="jr-txt"><b>{s.name}</b><small><Ic size={11} />{s.kind === 'mock' ? 'Mocks & practice' : s.kind === 'descriptive' ? 'Writing + AI feedback' : s.kind === 'interview' ? 'Interview prep' : s.kind === 'gd' ? 'GD tips' : s.kind === 'physical' ? 'Physical guide' : s.kind === 'counselling' ? 'Counselling guide' : s.kind === 'docs' ? 'Checklist' : s.kind === 'skill' ? 'Skill test' : 'Revision'}{s.generic ? ' · varies' : ''}</small></span></>;
      return hrefBase ? <a key={i} href={`${hrefBase}?stage=${i}`} className={'jr-step' + (i === active ? ' on' : '')}>{inner}</a> : <button key={i} role="tab" aria-selected={i === active} className={'jr-step' + (i === active ? ' on' : '')} onClick={() => onPick?.(i)}>{inner}</button>; })}</div>
  );
}

export default function JourneyPage({ id, stage }: { id: string; stage?: string }) {
  const j = journeyFor(id) || journeyById(id); const e = examById(id);
  const [i, setI] = useState(() => (stage != null && stage !== '' ? Math.min(+stage || 0, (j?.stages.length || 1) - 1) : j ? stageOf(j, id) : 0));
  useEffect(() => { if (j) history.replaceState(null, '', `#/journey/${id}?stage=${i}`); }, [i]); // eslint-disable-line
  if (!j) return <div className="card empty"><h4>No journey for this exam yet</h4><a className="btn btn-primary btn-sm mt16" href="#/exams">Back to catalog</a></div>;
  const s = j.stages[i];
  return (
    <div className="stack">
      <a href={e ? '#/exam/' + e.id : '#/exams'} className="small bold row" style={{ gap: 4 }}><ArrowLeft size={15} />{e ? e.short : 'Exam catalog'}</a>
      <div className="card jr-hero"><div className="tiny bold muted">FULL SELECTION JOURNEY</div><h1 style={{ fontSize: 26, marginTop: 4 }}>{j.title}</h1><p className="muted small mt8">{j.stages.length} stages · prepare for each one here. {j.note || ''}</p>
        <JourneyStepper j={j} active={i} onPick={setI} /></div>
      <StageView key={i} s={s} n={i + 1} />
      <Note>Stages follow recent official notifications. Patterns, events and standards can change — always confirm in the current official notice. PrepNova is not affiliated with any exam body.</Note>
    </div>
  );
}

function StageView({ s, n }: { s: Stage; n: number }) {
  const Ic = KIND_ICON[s.kind];
  return (
    <div className="stack">
      <div className="card"><div className="row wrap" style={{ gap: 8 }}><span className="badge">Stage {n}</span><span className="badge"><Ic size={12} />{s.kind}</span>{s.generic && <span className="badge b-warn"><AlertTriangle size={11} />Varies — check the notice</span>}</div>
        <h2 className="mt8" style={{ fontSize: 21 }}>{s.name}</h2><p className="muted mt8">{s.what}</p>
        {s.practice?.length ? <div className="row wrap mt12" style={{ gap: 8 }}>{s.practice.map((p) => <a key={p.href} className="chip" href={p.href}>{p.label}</a>)}</div> : null}
      </div>
      {s.exams?.length ? <Mocks ids={s.exams} /> : null}
      {s.writing?.length ? <div className="card"><div className="card-head"><h3><PenLine size={18} color="#f59e0b" />Descriptive practice with AI feedback</h3></div><Writing only={s.writing} embedded /></div> : null}
      {s.preset && <InterviewPrep preset={s.preset} />}
      {s.kind === 'gd' && <GD />}
      {s.physical && <Physical k={s.physical} />}
      {s.counselling && <Counselling k={s.counselling} />}
      {s.kind === 'docs' && <Docs />}
    </div>
  );
}

function Mocks({ ids }: { ids: string[] }) {
  const { launch, busy } = useLaunch(); const list = ids.filter(examExists).map((x) => examById(x)!);
  return (
    <div className="card">{busy && <div className="modal-bg"><div className="modal" style={{ maxWidth: 340 }}><Spinner label="Generating a fresh paper…" /></div></div>}
      <div className="card-head"><h3><ListChecks size={18} color="#6366f1" />Mocks for this stage</h3></div>
      <div className="grid gauto">{list.map((e) => <div key={e.id} className="jr-mock"><div className="bold small">{e.name}</div><div className="tiny muted">{e.desc}{e.approx ? ' · approximate pattern' : ''}</div>
        <div className="row wrap mt8" style={{ gap: 6 }}><button className="btn btn-sm btn-primary" onClick={() => launch(specFromExam(e, 'Moderate', { scale: 0.25 }))}><Zap size={14} />Mini mock</button><button className="btn btn-sm" onClick={() => launch(specFromExam(e, 'Moderate'))}><Play size={14} />Full · {totalQs(e)} Qs</button><a className="btn btn-sm btn-ghost" href={'#/exam/' + e.id}>Details</a></div></div>)}</div>
    </div>
  );
}

const tipKey = (p: string) => 'lp.tips.' + p;
export function InterviewPrep({ preset }: { preset: Preset }) {
  const d = INTERVIEW[preset]; const [done, setDone] = useState<number[]>(() => { try { return JSON.parse(localStorage.getItem(tipKey(preset)) || '[]'); } catch { return []; } });
  const toggle = (k: number) => { const n = done.includes(k) ? done.filter((x) => x !== k) : [...done, k]; setDone(n); localStorage.setItem(tipKey(preset), JSON.stringify(n)); };
  return (
    <div className="stack">
      <div className="card"><div className="card-head"><h3><MessageSquare size={18} color="#8b5cf6" />{d.title}: common questions</h3><span className="small muted">{d.qa.length} questions · simple model answers</span></div>
        <div className="col" style={{ gap: 8 }}>{d.qa.map((x, k) => <details key={k} className="jr-qa" open={k === 0}><summary><span>{x.q}</span><ChevronDown size={16} /></summary><p>{x.a}</p></details>)}</div>
        <p className="tiny muted mt8">Model answers are a guide — say them in your own words with your own examples.</p></div>
      <MockInterview preset={preset} />
      <div className="card"><div className="card-head"><h3><CheckCircle2 size={18} color="#10b981" />Preparation checklist</h3><span className="small muted">{done.length}/{d.tips.length} done</span></div>
        <div className="col" style={{ gap: 6 }}>{d.tips.map((t, k) => <button key={k} className={'jr-tip' + (done.includes(k) ? ' on' : '')} onClick={() => toggle(k)}>{done.includes(k) ? <CheckCircle2 size={18} /> : <Circle size={18} />}<span>{t}</span></button>)}</div></div>
    </div>
  );
}

interface Turn { q: string; a?: string; fb?: { score?: number; good?: string; improve?: string; better?: string } }
function MockInterview({ preset }: { preset: Preset }) {
  const d = INTERVIEW[preset]; const ROUNDS = 5;
  const [turns, setTurns] = useState<Turn[]>([]); const [ans, setAns] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [summary, setSummary] = useState(''); const [voice, setVoice] = useState(false);
  const stt = useSTT(); const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [turns.length, summary]);
  const sys = `You are a polite but probing interview panel member for a ${d.title}. Ask one realistic question at a time (no numbering). After the candidate answers, give short, kind, specific feedback in very simple English.`;
  function start() { setTurns([{ q: d.qa[0].q }]); setSummary(''); setErr(''); if (voice) speak(d.qa[0].q); }
  async function submit() {
    const a = ans.trim(); if (a.length < 3) return; const cur = turns[turns.length - 1]; const last = turns.length >= ROUNDS;
    setBusy(true); setErr('');
    try {
      const hist: Msg[] = turns.slice(0, -1).flatMap((t) => [{ role: 'assistant', content: t.q } as Msg, { role: 'user', content: t.a || '' } as Msg]);
      const raw = await chat([{ role: 'system', content: sys }, ...hist, { role: 'assistant', content: cur.q }, { role: 'user', content: a }, { role: 'system', content: `Reply ONLY JSON: {"score":1-10,"good":"one line: what was good","improve":"one line: what to improve","better":"a better 2-3 sentence answer in simple words"${last ? ',"summary":"3 short lines: overall impression, top strength, top thing to work on"' : ',"next":"the next interview question"'}}` }], { json: true, timeoutMs: 60000, retries: 1, temperature: 0.5 });
      const j = extractJSON<{ score?: number; good?: string; improve?: string; better?: string; next?: string; summary?: string }>(raw);
      const nt = [...turns]; nt[nt.length - 1] = { ...cur, a, fb: { score: j.score, good: j.good, improve: j.improve, better: j.better } };
      const nextQ = !last ? (j.next && j.next.length > 5 ? j.next : d.qa[nt.length % d.qa.length].q) : '';
      if (!last) nt.push({ q: nextQ }); else setSummary(j.summary || 'Interview complete. Review the feedback above.');
      setTurns(nt); setAns(''); if (voice && nextQ) speak(nextQ);
    } catch (e) { setErr(((e as Error).message || 'AI error.') + ' Your answer is kept — try again.'); } finally { setBusy(false); }
  }
  return (
    <div className="card"><div className="card-head"><h3><Sparkles size={18} color="#ec4899" />AI mock interview</h3><span className="small muted">{ROUNDS} questions · feedback after each</span></div>
      {!turns.length ? <div><p className="small muted">The AI plays the panel. Answer by typing or speaking; you get a score, what was good, what to improve and a better answer.</p>
        <div className="row wrap mt12" style={{ gap: 8 }}><button className="btn btn-primary" onClick={start}><Play size={16} />Start mock interview</button><label className="row small" style={{ gap: 6 }}><input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} /><Volume2 size={14} />Read questions aloud</label></div></div> :
        <div className="col" style={{ gap: 10 }}>
          {turns.map((t, k) => <div key={k} className="jr-turn"><div className="jr-q"><b>Q{k + 1}.</b> {t.q}</div>{t.a && <div className="jr-a">{t.a}</div>}
            {t.fb && <div className="jr-fb"><div className="row wrap" style={{ gap: 6 }}>{t.fb.score != null && <span className={'badge ' + (t.fb.score >= 7 ? 'b-ok' : t.fb.score >= 5 ? 'b-warn' : 'b-bad')}>{t.fb.score}/10</span>}</div>{t.fb.good && <p><b>Good:</b> {t.fb.good}</p>}{t.fb.improve && <p><b>Improve:</b> {t.fb.improve}</p>}{t.fb.better && <p><b>Better answer:</b> {t.fb.better}</p>}</div>}</div>)}
          {summary ? <div className="note ok"><div><b>Overall</b><p className="small" style={{ whiteSpace: 'pre-line' }}>{summary}</p><button className="btn btn-sm mt8" onClick={start}>Try again</button></div></div> :
            <div><textarea className="input" rows={3} value={stt.listening ? (ans + ' ' + stt.interim).trim() : ans} onChange={(e) => setAns(e.target.value)} placeholder="Type your answer… (or use the mic)" />
              <div className="row wrap mt8" style={{ gap: 8 }}><button className="btn btn-primary" disabled={busy || ans.trim().length < 3} onClick={submit}>{busy ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <Send size={16} />}{busy ? 'Panel is thinking…' : 'Submit answer'}</button>
                {stt.supported && <button className="btn" onClick={() => (stt.listening ? stt.stop() : stt.start((t) => setAns((x) => (x + ' ' + t).trim())))}>{stt.listening ? <MicOff size={16} /> : <Mic size={16} />}{stt.listening ? 'Stop' : 'Speak'}</button>}
                <span className="tiny muted" style={{ marginLeft: 'auto' }}>Q{turns.length}/{ROUNDS} · AI: {providerLabel()}</span></div>
              {(err || stt.error) && <p className="small" style={{ color: 'var(--bad, #dc2626)', marginTop: 8 }}>{err || stt.error}</p>}</div>}
          <div ref={end} />
        </div>}
    </div>
  );
}

function GD() { return <div className="card"><div className="card-head"><h3><Users size={18} color="#0ea5e9" />Group discussion / group exercise tips</h3></div><ol className="jr-list">{GD_TIPS.map((t) => <li key={t}>{t}</li>)}</ol><div className="row wrap mt12" style={{ gap: 8 }}><a className="chip" href="#/tutor">Practise GD with the AI English tutor</a><a className="chip" href="#/skills/communication">Communication practice</a></div></div>; }
function Physical({ k }: { k: 'rrb-d' | 'ssc-gd' | 'generic' }) {
  const p = PHYSICAL[k]; const g = k === 'generic' ? null : PHYSICAL.generic;
  return <div className="card"><div className="card-head"><h3><Dumbbell size={18} color="#ef4444" />{p.title}</h3></div>
    {p.rows && <div className="table-wrap"><table className="table"><thead><tr><th>Event</th><th>Men</th><th>Women</th></tr></thead><tbody>{p.rows.map((r) => <tr key={r[0]}><td className="bold small">{r[0]}</td><td className="small">{r[1]}</td><td className="small">{r[2]}</td></tr>)}</tbody></table></div>}
    <ul className="jr-list">{p.points.map((t) => <li key={t}>{t}</li>)}{g?.points.slice(1, 4).map((t) => <li key={t}>{t}</li>)}</ul></div>;
}
function Counselling({ k }: { k: keyof typeof COUNSELLING }) {
  const c = COUNSELLING[k];
  return <div className="card"><div className="card-head"><h3><Route size={18} color="#10b981" />{c.title}: step by step</h3>{c.site && <a className="btn btn-sm btn-ghost" href={c.site.url} target="_blank" rel="noopener"><ExternalLink size={14} />{c.site.label}</a>}</div>
    <ol className="jr-list">{c.steps.map((t) => <li key={t}>{t}</li>)}</ol><p className="tiny muted mt8">Dates and rules are announced every year on the official portal — follow it closely.</p></div>;
}
function Docs() { const [d, setD] = useState<number[]>([]); return <div className="card"><div className="card-head"><h3><FileCheck2 size={18} color="#6366f1" />Documents checklist</h3><span className="small muted">{d.length}/{DOCS.length}</span></div><div className="col" style={{ gap: 6 }}>{DOCS.map((t, k) => <button key={k} className={'jr-tip' + (d.includes(k) ? ' on' : '')} onClick={() => setD(d.includes(k) ? d.filter((x) => x !== k) : [...d, k])}>{d.includes(k) ? <CheckCircle2 size={18} /> : <Circle size={18} />}<span>{t}</span></button>)}</div><p className="tiny muted mt8">The notice lists the exact documents and formats for your post.</p></div>; }

export function useJourney(examId: string) { return useMemo(() => journeyFor(examId), [examId]); }

export function JourneysIndex() {
  const list = JOURNEYS_LIST();
  return (
    <div className="stack">
      <div className="page-head" style={{ marginBottom: 0 }}><div><h1>Exam journeys</h1><p>Every stage of selection — from the first written test to interview, physical test or counselling — with practice for each stage.</p></div></div>
      <div className="grid gauto">{list.map(({ j, first }) => <a key={j.id} href={`#/journey/${first}`} className="card hover" style={{ color: 'inherit' }}><div className="bold">{j.title}</div>
        <div className="jr-card-steps mt8">{j.stages.map((s, k) => <span key={k} className="badge">{k + 1}. {s.name}</span>)}</div></a>)}</div>
    </div>
  );
}
const JOURNEYS_LIST = () => JOURNEYS.map((j) => ({ j, first: j.stages.flatMap((s) => s.exams || []).find(examExists) || j.id }));

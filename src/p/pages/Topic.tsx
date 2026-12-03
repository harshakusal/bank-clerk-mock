import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Play, Trophy, Lightbulb, AlertTriangle, Sigma, RefreshCw, Eye, EyeOff, CheckCircle2, Sparkles, Layers } from 'lucide-react';
import { SUBJECTS, topicTree, ALL_SETS } from '../bank';
import { lessonFor } from '../lessons';
import { useApp } from '../ctx';
import { topicProgress, loadMastery, loadSummaries } from '../store';
import { Tile, Mastery, Spinner, Note, accBadge } from '../ui/kit';
import { QBody, Solution } from '../ui/Solution';
import { makePaper } from '../makePaper';
import { useLaunch, newSeed } from '../launch';
import type { Q, Level } from '../core';
import { chat } from '../ai';

type Tab = 'learn' | 'practice' | 'conquer';
export default function Topic({ subject, topic, tab: t0 }: { subject: string; topic: string; tab: string }) {
  const { user, nav } = useApp(); const info = SUBJECTS.find((s) => s.id === subject); const node = useMemo(() => topicTree()[subject]?.find((t) => t.topic === topic), [subject, topic]);
  const [tab, setTab] = useState<Tab>((['learn', 'practice', 'conquer'].includes(t0) ? t0 : 'learn') as Tab);
  const prog = useMemo(() => topicProgress(user.id).find((p) => p.key === `${subject}/${topic}`), [user.id, subject, topic]);
  if (!info || !node) return <div className="card empty"><h4>Topic not found</h4><a className="btn btn-primary btn-sm mt16" href="#/learn">Back to Learn</a></div>;
  const go = (t: Tab) => { setTab(t); history.replaceState(null, '', `#/topic/${subject}/${encodeURIComponent(topic)}?tab=${t}`); };
  return (
    <div className="stack">
      <a href={'#/learn/' + subject} className="small bold row" style={{ gap: 4 }}><ArrowLeft size={15} />{info.name}</a>
      <div className="row wrap between" style={{ gap: 16 }}>
        <div className="row"><Tile icon={info.icon} color={info.color} size={52} /><div><h1 style={{ fontSize: 28 }}>{topic}</h1><div className="row mt8"><Mastery level={prog?.level ?? 0} /><span className="small muted">{prog?.label ?? 'Not started'}{prog?.attempted ? ` · ${prog.accuracy.toFixed(0)}% over ${prog.attempted} Qs` : ''}</span>{prog?.conquered && <span className="badge b-ok"><Trophy size={11} />Mastered</span>}</div></div></div>
      </div>
      <div className="lpc">{([['learn', '1 · Learn', 'Concept, methods & examples', <BookOpen key="b" size={18} />], ['practice', '2 · Practice', 'Graded questions, instant solutions', <Play key="p" size={18} />], ['conquer', '3 · Conquer', 'Mastery test · pass at 80%', <Trophy key="t" size={18} />]] as [Tab, string, string, React.ReactNode][]).map(([k, n, d, ic]) => <div key={k} className={'step' + (tab === k ? ' on' : '')} onClick={() => go(k)} role="button" tabIndex={0}><div className="row between"><span className="n">{n}</span>{ic}</div><div className="small muted mt8">{d}</div></div>)}</div>
      {tab === 'learn' && <LearnTab subject={subject} topic={topic} subs={node.subs} onNext={() => go('practice')} />}
      {tab === 'practice' && <PracticeTab subject={subject} topic={topic} subs={node.subs} />}
      {tab === 'conquer' && <ConquerTab subject={subject} topic={topic} uid={user.id} onLearn={() => nav(`topic/${subject}/${encodeURIComponent(topic)}?tab=learn`)} />}
    </div>
  );
}

function useExamples(subject: string, topic: string, n: number, level: Level, seed: number) {
  const [qs, setQs] = useState<Q[] | null>(null);
  useEffect(() => { setQs(null); makePaper({ title: 'ex', kind: 'practice', key: 'ex', level, seed, minutes: 0, sectional: false, practice: true, graded: true, sections: [{ name: topic, count: n, from: [{ subject, topics: [topic] }], pos: 1, neg: 0 }] }).then((p) => setQs(p.questions)).catch(() => setQs([])); }, [subject, topic, n, level, seed]);
  return qs;
}

function LearnTab({ subject, topic, subs, onNext }: { subject: string; topic: string; subs: string[]; onNext: () => void }) {
  const lesson = lessonFor(subject, topic); const [seed, setSeed] = useState(() => newSeed()); const ex = useExamples(subject, topic, 3, 'Moderate', seed);
  const [show, setShow] = useState<Record<number, boolean>>({}); const sets = ALL_SETS.filter((s) => s.subject === subject && s.topic === topic);
  const [ai, setAi] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  async function explain() { setBusy(true); setErr(''); try { setAi(await chat([{ role: 'system', content: 'You are a patient teacher for Indian students. Explain in very simple English with a small worked example. Show a standard method and a shortcut if one exists. Under 250 words. Plain text, short paragraphs and numbered steps.' }, { role: 'user', content: `Teach me "${topic}" (${SUBJECTS.find((s) => s.id === subject)?.name}). Subtopics: ${subs.slice(0, 8).join(', ')}.` }])); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } }
  return (
    <div className="grid g3" style={{ alignItems: 'start' }}>
      <div className="span2 stack">
        {lesson ? <>
          <div className="card"><div className="card-head"><h3><BookOpen size={18} color="var(--primary)" />Concept in simple words</h3></div><p style={{ lineHeight: 1.75 }}>{lesson.concept}</p>
            {lesson.formulas?.length ? <><div className="small bold mt16 mb8 row"><Sigma size={15} />Key formulas</div><div className="col" style={{ gap: 6 }}>{lesson.formulas.map((f) => <div key={f} className="formula">{f}</div>)}</div></> : null}
          </div>
          <div className="card"><div className="card-head"><h3><Layers size={18} color="#8b5cf6" />Methods</h3><span className="small muted">Pick the one that clicks for you</span></div>
            <div className="grid g2">{lesson.methods.map((m, i) => <div key={m.name} className="method" style={{ marginTop: 0, background: 'var(--surface-2)' }}><div className="bold small mb8" style={{ color: 'var(--primary-text)' }}>Method {i + 1} · {m.name}</div><ol style={{ margin: 0, paddingLeft: 18 }} className="small">{m.how.map((h, j) => <li key={j} style={{ margin: '3px 0' }}>{h}</li>)}</ol></div>)}</div>
          </div>
          {(lesson.tricks?.length || lesson.mistakes?.length) ? <div className="grid g2">
            {lesson.tricks?.length ? <div className="card"><div className="card-head"><h3><Lightbulb size={18} color="#f59e0b" />Tricks</h3></div><ul className="ticks small">{lesson.tricks.map((t) => <li key={t}>{t}</li>)}</ul></div> : null}
            {lesson.mistakes?.length ? <div className="card"><div className="card-head"><h3><AlertTriangle size={18} color="#ef4444" />Common mistakes</h3></div><ul className="ticks small">{lesson.mistakes.map((t) => <li key={t}>{t}</li>)}</ul></div> : null}
          </div> : null}
        </> : <div className="card"><div className="card-head"><h3><BookOpen size={18} />Quick revision</h3></div><p className="small muted">This topic is fact-based. Read the worked examples and revision cards below, then practise — every solution explains the answer.</p>
          <div className="mt12 card" style={{ background: 'var(--grad-soft), var(--surface)', boxShadow: 'none' }}><div className="row between wrap"><div className="small"><b>Want a lesson?</b> <span className="muted">Ask the AI to explain {topic} simply.</span></div><button className="btn btn-sm btn-primary" onClick={explain} disabled={busy}><Sparkles size={14} />{busy ? 'Writing…' : 'Explain with AI'}</button></div>{ai && <div className="small mt12" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{ai}</div>}{err && <Note kind="bad" style={{ marginTop: 10 }}>{err}</Note>}</div>
        </div>}
        <div className="card"><div className="card-head"><h3>Worked examples · Easy → Hard</h3><button className="btn btn-sm btn-ghost" onClick={() => { setSeed(newSeed()); setShow({}); }}><RefreshCw size={14} />New examples</button></div>
          {!ex ? <Spinner label="Generating examples…" /> : ex.map((q, i) => <div key={q.id} className="qcard"><div className="row between mb8"><span className="row"><span className="bold">Example {i + 1}</span><span className={'badge ' + (q.d === 1 ? 'b-ok' : q.d === 2 ? 'b-warn' : 'b-bad')}>{['', 'Easy', 'Moderate', 'Hard'][q.d]}</span><span className="badge">{q.sub}</span></span><button className="btn btn-sm btn-soft" onClick={() => setShow((s) => ({ ...s, [i]: !s[i] }))}>{show[i] ? <><EyeOff size={14} />Hide</> : <><Eye size={14} />Show solution</>}</button></div><QBody q={q} compact />{show[i] && <><div className="opts" style={{ marginTop: 10 }}>{q.opts.map((o, k) => <div key={k} className={'opt' + (k === q.ans ? ' right' : '')} style={{ padding: '8px 12px', cursor: 'default' }}><span className="k">{'ABCDE'[k]}</span>{o}</div>)}</div><Solution q={q} /></>}</div>)}
        </div>
        {!lesson && sets.length > 0 && <div className="card"><div className="card-head"><h3>Revision cards</h3><span className="small muted">{sets.reduce((a, s) => a + s.items.length, 0)} facts</span></div><div className="col" style={{ gap: 8 }}>{sets.flatMap((s) => s.items.slice(0, 40).map((it, i) => <details key={s.sub + i} style={{ border: '1px solid var(--border)', borderRadius: 12, padding: '10px 14px' }}><summary className="small bold" style={{ cursor: 'pointer' }}>{it[0]}</summary><div className="small mt8"><span className="badge b-ok"><CheckCircle2 size={11} />{it[1][0]}</span><p className="muted mt8">{it[2]}</p></div></details>))}</div></div>}
      </div>
      <div className="card" style={{ position: 'sticky', top: 80 }}><div className="card-head"><h3>Subtopics</h3></div><div className="row wrap" style={{ gap: 6 }}>{subs.map((s) => <span key={s} className="badge">{s}</span>)}</div><div className="divider" /><p className="small muted">Done reading? Move to graded practice with instant feedback.</p><button className="btn btn-primary mt12" style={{ width: '100%' }} onClick={onNext}><Play size={16} />Go to Practice</button></div>
    </div>
  );
}

function PracticeTab({ subject, topic, subs }: { subject: string; topic: string; subs: string[] }) {
  const { launch, busy } = useLaunch(); const [sel, setSel] = useState<string[]>([]); const [n, setN] = useState(10);
  const from = [{ subject, topics: [topic], subs: sel.length ? sel : undefined }];
  const go = (level: Level, graded: boolean, label: string) => launch({ title: `${topic} · ${label}`, kind: 'practice', key: `practice:${subject}/${topic}`, level, minutes: 0, sectional: false, practice: true, graded, sections: [{ name: topic, count: n, from, pos: 1, neg: 0 }] });
  return (
    <div className="grid g3" style={{ alignItems: 'start' }}>
      {busy && <div className="modal-bg"><div className="modal" style={{ maxWidth: 340 }}><Spinner label="Preparing practice…" /></div></div>}
      <div className="span2 card">
        <div className="card-head"><h3>Choose a practice set</h3></div>
        <div className="grid g2">{([['Graded', 'Moderate', true, 'Starts easy, ends hard. Best first step.', '#6366f1'], ['Easy', 'Easy', false, 'Build confidence with the basics.', '#10b981'], ['Moderate', 'Moderate', false, 'Real exam level.', '#f59e0b'], ['Hard', 'Hard', false, 'Tougher than the exam — multi-step and close options.', '#ef4444']] as [string, Level, boolean, string, string][]).map(([l, lv, g, d, c]) => (
          <button key={l} className="card hover" style={{ textAlign: 'left', borderTop: `3px solid ${c}`, boxShadow: 'none' }} onClick={() => go(lv, g, l)}><div className="row between"><b>{l}</b><Play size={16} color={c} /></div><p className="small muted mt8">{d}</p></button>))}</div>
        <p className="tiny muted mt12">Practice mode: check each answer instantly and see the full solution with alternate methods. Untimed — but time per question is still tracked.</p>
      </div>
      <div className="card"><div className="card-head"><h3>Options</h3></div>
        <label className="field">Questions: {n}<input type="range" min={5} max={40} step={5} value={n} onChange={(e) => setN(+e.target.value)} /></label>
        {subs.length > 1 && <><div className="small bold mt16 mb8">Focus on subtopics (optional)</div><div className="row wrap" style={{ gap: 6 }}>{subs.map((s) => <span key={s} className={'chip' + (sel.includes(s) ? ' on' : '')} style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => setSel((x) => (x.includes(s) ? x.filter((y) => y !== s) : [...x, s]))}>{s}</span>)}</div></>}
      </div>
    </div>
  );
}

function ConquerTab({ subject, topic, uid, onLearn }: { subject: string; topic: string; uid: string; onLearn: () => void }) {
  const { launch, busy } = useLaunch(); const key = `${subject}/${topic}`; const m = loadMastery(uid)[key];
  const tries = loadSummaries(uid).filter((s) => s.kind === 'conquer' && s.key === 'conquer:' + key).reverse();
  const start = () => launch({ title: `Conquer · ${topic}`, kind: 'conquer', key: 'conquer:' + key, topicKey: key, level: 'Hard', minutes: 15, sectional: false, practice: false, graded: true, sections: [{ name: topic, count: 15, from: [{ subject, topics: [topic] }], pos: 1, neg: 0 }] });
  return (
    <div className="grid g2">
      {busy && <div className="modal-bg"><div className="modal" style={{ maxWidth: 340 }}><Spinner label="Preparing mastery test…" /></div></div>}
      <div className="card" style={{ background: m?.conquered ? 'linear-gradient(135deg, rgba(16,185,129,.12), transparent), var(--surface)' : 'var(--grad-soft), var(--surface)' }}>
        <div className="row"><div className="icon-tile" style={{ background: m?.conquered ? 'var(--ok)' : 'var(--grad)', color: '#fff', width: 56, height: 56 }}><Trophy size={26} /></div><div><h2>{m?.conquered ? 'Topic mastered!' : 'Mastery test'}</h2><p className="muted small">{m?.conquered ? `Conquered on ${new Date(m.at!).toLocaleDateString('en-IN', { dateStyle: 'medium' })}. Retake any time to stay sharp.` : '15 questions · 15 minutes · gets harder as you go · no negative marking'}</p></div></div>
        <ul className="ticks small mt16"><li>Score <b>80% or more</b> (12/15) to mark {topic} as Mastered.</li><li>Your mastery level shows on the dashboard and in the Mastery map.</li><li>Fresh questions every attempt.</li></ul>
        <div className="row mt16"><button className="btn btn-primary btn-lg" onClick={start}><Trophy size={17} />{m?.conquered ? 'Retake' : 'Start Conquer test'}</button><button className="btn" onClick={onLearn}>Revise first</button></div>
        {m && <div className="small muted mt12">Best score: <b>{m.best}%</b></div>}
      </div>
      <div className="card"><div className="card-head"><h3>Attempts</h3></div>{tries.length ? <div className="col" style={{ gap: 6 }}>{tries.slice(0, 8).map((t) => <a key={t.id} href={'#/report/' + t.id} className="row between small" style={{ color: 'inherit', padding: '6px 0' }}><span>{new Date(t.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span><span className="row"><b className="mono">{t.correct}/{t.total}</b><span className={'badge ' + (t.passed ? 'b-ok' : accBadge(t.accuracy))}>{t.passed ? 'Passed' : 'Not yet'}</span></span></a>)}</div> : <p className="small muted">No attempts yet. Tip: finish at least one graded practice set first.</p>}</div>
    </div>
  );
}

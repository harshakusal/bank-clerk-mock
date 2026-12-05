import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Clock, Flag, ChevronLeft, ChevronRight, Eraser, Send, LayoutGrid, X, Pause, Play, CheckCircle2, XCircle, Maximize, Minimize, Calculator as CalcIcon } from 'lucide-react';
import { useApp } from '../ctx';
import { saveAttempt, type Paper } from '../store';
import { syncAttempt } from '../sync';
import { scoreAttempt, clock } from '../analysis';
import { subjectName } from '../bank';
import { Modal } from '../ui/kit';
import { QBody, Solution } from '../ui/Solution';
import Instructions, { rollNo } from '../ui/Instructions';
import Calculator from '../ui/Calculator';

type St = 'nv' | 'na' | 'an' | 'mk' | 'am';
interface Saved { paper: Paper; answers: (number | null)[]; marked: boolean[]; visited: boolean[]; times: number[]; remaining: number[]; sec: number; cur: number; checked: boolean[]; savedAt: string }

export default function CBT({ paper, onExit }: { paper: Paper; onExit: () => void }) {
  const { user, nav, refresh, isGuest } = useApp(); const n = paper.questions.length; const SK = `lp.u.${user.id}.inprogress`;
  const restored = useMemo<Saved | null>(() => { try { const s = JSON.parse(localStorage.getItem(SK) || 'null'); return s?.paper?.id === paper.id ? s : null; } catch { return null; } }, []); // eslint-disable-line
  const secTimes = paper.sectional ? paper.sections.map((s) => s.time ?? Math.round((paper.minutes * 60 * (s.end - s.start)) / n)) : [paper.minutes * 60];
  const [answers, setAnswers] = useState<(number | null)[]>(restored?.answers ?? Array(n).fill(null));
  const [marked, setMarked] = useState<boolean[]>(restored?.marked ?? Array(n).fill(false));
  const [visited, setVisited] = useState<boolean[]>(restored?.visited ?? Array(n).fill(false));
  const [checked, setChecked] = useState<boolean[]>(restored?.checked ?? Array(n).fill(false));
  const times = useRef<number[]>(restored?.times ?? Array(n).fill(0));
  const [remaining, setRemaining] = useState<number[]>(restored?.remaining ?? secTimes);
  const [sec, setSec] = useState(restored?.sec ?? 0); const [cur, setCur] = useState(restored?.cur ?? 0);
  const [sel, setSel] = useState<number | null>(null); const [confirm, setConfirm] = useState(false); const [side, setSide] = useState(false); const [paused, setPaused] = useState(false); const [full, setFull] = useState(false);
  const [elapsed, setElapsed] = useState(0); const done = useRef(false);
  const [started, setStarted] = useState(!!restored || paper.practice); const [calc, setCalc] = useState(false); const startedRef = useRef(started); startedRef.current = started;
  const [cand, setCand] = useState(() => (paper.meta?.challenge && isGuest ? localStorage.getItem('lp.challenge.name') || '' : user.name));
  const q = paper.questions[cur]; const S = paper.sections[sec] ?? paper.sections[0];
  const practice = paper.practice;
  useEffect(() => { setSel(answers[cur]); setVisited((v) => (v[cur] ? v : v.map((x, i) => (i === cur ? true : x)))); }, [cur]); // eslint-disable-line
  const secOf = (i: number) => Math.max(0, paper.sections.findIndex((s) => i >= s.start && i < s.end));

  const submit = useCallback(async (auto = false) => {
    if (done.current) return; done.current = true;
    const summary = scoreAttempt(paper, answers, times.current);
    await saveAttempt(user.id, { summary, paper, answers, times: times.current, marked });
    syncAttempt(user.id, summary, paper);
    localStorage.removeItem(SK); onExit(); refresh(); nav('report/' + paper.id + (auto ? '?auto=1' : ''));
  }, [answers, marked, paper]); // eslint-disable-line

  // timer
  useEffect(() => {
    const t = setInterval(() => {
      if (paused || done.current || !started) return;
      times.current[cur] = (times.current[cur] || 0) + 1; setElapsed((e) => e + 1);
      if (practice) return;
      setRemaining((r) => { const k = paper.sectional ? sec : 0; const nr = r.slice(); nr[k] = Math.max(0, nr[k] - 1); return nr; });
    }, 1000);
    return () => clearInterval(t);
  }, [cur, sec, paused, practice, started]); // eslint-disable-line
  useEffect(() => {
    if (practice || done.current) return; const k = paper.sectional ? sec : 0;
    if (remaining[k] <= 0) { if (paper.sectional && sec < paper.sections.length - 1) { setSec(sec + 1); setCur(paper.sections[sec + 1].start); } else submit(true); }
  }, [remaining]); // eslint-disable-line
  // autosave
  const persist = () => { try { localStorage.setItem(SK, JSON.stringify({ paper, answers, marked, visited, times: times.current, remaining, sec, cur, checked, savedAt: new Date().toISOString() })); } catch { /* storage full */ } };
  const persistRef = useRef(persist); persistRef.current = persist;
  useEffect(() => { const t = setInterval(() => { if (!done.current && startedRef.current) persistRef.current(); }, 4000); return () => clearInterval(t); }, []);
  useEffect(() => { const f = (e: BeforeUnloadEvent) => { if (!done.current) { e.preventDefault(); } }; addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, []);

  const status = (i: number): St => { const a = answers[i] != null; return marked[i] ? (a ? 'am' : 'mk') : a ? 'an' : visited[i] ? 'na' : 'nv'; };
  const go = (i: number) => { if (i < 0 || i >= n) return; const s = secOf(i); if (paper.sectional && s !== sec) return; setCur(i); if (s !== sec) setSec(s); setSide(false); };
  useEffect(() => { document.querySelector('.cbt-secs .on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, [sec]);
  const commit = (val: number | null) => setAnswers((a) => a.map((x, i) => (i === cur ? val : x)));
  const next = () => { if (cur + 1 < (paper.sectional ? S.end : n)) go(cur + 1); else if (!paper.sectional && cur + 1 >= n) setConfirm(true); else if (paper.sectional && sec < paper.sections.length - 1) setConfirm(true); };
  const saveNext = () => { commit(sel); next(); };
  const markNext = () => { commit(sel); setMarked((m) => m.map((x, i) => (i === cur ? true : x))); next(); };
  const clear = () => { setSel(null); commit(null); setMarked((m) => m.map((x, i) => (i === cur ? false : x))); };
  const choose = (k: number) => { if (practice && checked[cur]) return; setSel(k); if (!practice) commit(k); };
  const check = () => { if (sel == null) return; commit(sel); setChecked((c) => c.map((x, i) => (i === cur ? true : x))); };
  const nextSection = () => { setConfirm(false); if (sec < paper.sections.length - 1) { setRemaining((r) => r.map((x, i) => (i === sec ? 0 : x))); setSec(sec + 1); setCur(paper.sections[sec + 1].start); } };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!started || confirm || calc || (e.target as HTMLElement)?.tagName === 'INPUT') return;
      const d = parseInt(e.key, 10); if (d >= 1 && d <= q.opts.length) choose(d - 1);
      else if (e.key === 'ArrowRight') { practice ? next() : saveNext(); } else if (e.key === 'ArrowLeft') go(cur - 1); else if (e.key.toLowerCase() === 'm' && !practice) markNext(); else if (e.key === 'Enter' && practice) { checked[cur] ? next() : check(); }
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  });

  const k = paper.sectional ? sec : 0; const left = remaining[k];
  const counts = useMemo(() => { const c = { an: 0, na: 0, nv: 0, mk: 0, am: 0 }; for (let i = 0; i < n; i++) c[status(i)]++; return c; }, [answers, marked, visited]); // eslint-disable-line
  const secCounts = paper.sections.map((s) => { let a = 0; for (let i = s.start; i < s.end; i++) if (answers[i] != null) a++; return a; });
  const practiceScore = practice ? checked.reduce((a, c, i) => a + (c && answers[i] === paper.questions[i].ans ? 1 : 0), 0) : 0;
  const toggleFull = () => { if (!document.fullscreenElement) { document.documentElement.requestFullscreen?.().then(() => setFull(true)).catch(() => {}); } else { document.exitFullscreen?.(); setFull(false); } };
  const isChecked = practice && checked[cur];

  if (!started) return <Instructions paper={paper} user={{ ...user, name: cand || user.name }} askName={!!paper.meta?.challenge && isGuest} onCancel={() => { localStorage.removeItem(SK); done.current = true; onExit(); }} onStart={(nm) => { if (nm) { setCand(nm); localStorage.setItem('lp.challenge.name', nm); } setStarted(true); }} />;
  return (
    <div className="cbt">
      <div className="cbt-top">
        <div className="flex1" style={{ minWidth: 0 }}><div className="title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{paper.title}</div><div className="tiny" style={{ opacity: .8 }}><span className="hide-sm">{cand || user.name} · Roll {rollNo(user)} · </span>{paper.level} · {n} questions{practice ? ' · Practice mode (instant feedback)' : ` · +${S.pos}/−${S.neg}`}</div></div>
        {practice ? <div className="timer"><CheckCircle2 size={16} />{practiceScore}/{checked.filter(Boolean).length} · {clock(elapsed)}</div> : <div className={'timer' + (left < 60 ? ' low' : '')} aria-live="polite"><Clock size={16} />{clock(left)}</div>}
        {paper.meta?.calc && <button className="btn btn-sm btn-icon" style={{ background: 'rgba(255,255,255,.1)', color: '#fff', borderColor: 'transparent' }} onClick={() => setCalc((c) => !c)} aria-label="Calculator"><CalcIcon size={16} /></button>}
        <button className="btn btn-sm hide-sm" style={{ background: 'rgba(255,255,255,.1)', color: '#fff', borderColor: 'transparent' }} onClick={() => setPaused(true)}><Pause size={14} />Pause</button>
        <button className="btn btn-sm btn-icon hide-sm" style={{ background: 'rgba(255,255,255,.1)', color: '#fff', borderColor: 'transparent' }} onClick={toggleFull} aria-label="Full screen">{full ? <Minimize size={15} /> : <Maximize size={15} />}</button>
        <button className="btn btn-sm pal-btn" onClick={() => setSide(true)} aria-label="Question palette"><LayoutGrid size={16} />{cur + 1}/{n}</button>
      </div>
      {paper.sections.length > 1 && <div className="cbt-secs">{paper.sections.map((s, i) => <button key={s.name} className={i === sec ? 'on' : ''} disabled={paper.sectional && i !== sec} onClick={() => { setSec(i); setCur(s.start); }}>{s.name}<span className="badge" style={{ background: i === sec ? 'rgba(255,255,255,.25)' : undefined, color: i === sec ? '#fff' : undefined }}>{secCounts[i]}/{s.end - s.start}</span>{paper.sectional && <span className="tiny">{clock(remaining[i])}</span>}</button>)}</div>}
      <div className="cbt-body">
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div className="cbt-q" style={{ flex: 1 }}>
            <div className="qhead">
              <div className="row wrap"><span className="bold">Question {cur + 1}</span><span className="badge">{subjectName(q.subject)}</span><span className="badge b-pri">{q.topic}</span>{q.sub !== q.topic && <span className="badge hide-sm">{q.sub}</span>}{q.src === 'ai' && <span className="badge b-ai" title={q.aiv ? 'Answer key confirmed by a second, independent AI pass' : 'Answer key not independently checked'}>AI-generated — verify{q.aiv ? ' · double-checked' : ''}</span>}<span className={'badge ' + (q.d === 1 ? 'b-ok' : q.d === 2 ? 'b-warn' : 'b-bad')}>{['', 'Easy', 'Moderate', 'Hard'][q.d]}</span></div>
              <span className="tiny muted mono">Time on this question: {clock(times.current[cur] || 0)}</span>
            </div>
            {paper.meta?.aiNote && cur === paper.sections[sec]?.start && <div className="note small mb8 ai-note" role="note">{paper.meta.aiNote}</div>}
            <QBody q={q} />
            <div className="opts" role="radiogroup">
              {q.opts.map((o, i) => { let cls = 'opt'; if (isChecked) { if (i === q.ans) cls += ' right'; else if (i === answers[cur]) cls += ' wrong'; } else if (sel === i) cls += ' sel'; return (
                <button key={i} className={cls} onClick={() => choose(i)} disabled={isChecked} role="radio" aria-checked={sel === i}><span className="k">{'ABCDE'[i]}</span><span style={{ whiteSpace: 'pre-wrap' }}>{o}</span>{isChecked && i === q.ans && <CheckCircle2 size={18} color="var(--ok)" style={{ marginLeft: 'auto' }} />}{isChecked && i === answers[cur] && i !== q.ans && <XCircle size={18} color="var(--bad)" style={{ marginLeft: 'auto' }} />}</button>); })}
            </div>
            {isChecked && <><div className={'note mt16 ' + (answers[cur] === q.ans ? 'ok' : 'bad')}><div className="bold">{answers[cur] === q.ans ? 'Correct! Well done.' : `Not quite — the answer is ${'ABCDE'[q.ans]}.`}</div></div><Solution q={q} user={answers[cur]} /></>}
          </div>
          <div className="cbt-actions">
            {practice ? <>
              <button className="btn" onClick={() => go(cur - 1)} disabled={cur === 0}><ChevronLeft size={16} />Previous</button>
              <div className="flex1" />
              {!isChecked ? <button className="btn btn-primary" onClick={check} disabled={sel == null}>Check answer</button> : <button className="btn btn-primary" onClick={() => (cur + 1 < n ? go(cur + 1) : setConfirm(true))}>{cur + 1 < n ? <>Next <ChevronRight size={16} /></> : <>Finish <Send size={15} /></>}</button>}
            </> : <>
              <button className="btn" onClick={markNext}><Flag size={15} /><span className="hide-sm">Mark for Review & Next</span><span className="show-sm">Mark & next</span></button>
              <button className="btn" onClick={clear}><Eraser size={15} /><span className="hide-sm">Clear Response</span><span className="show-sm">Clear</span></button>
              <div className="flex1" />
              <button className="btn hide-sm" onClick={() => go(cur - 1)} disabled={cur === 0 || (paper.sectional && cur === S.start)}><ChevronLeft size={16} />Previous</button>
              <button className="btn btn-primary" onClick={saveNext}>Save & Next <ChevronRight size={16} /></button>
            </>}
          </div>
        </div>
        {side && <div className="sheet-scrim" onClick={() => setSide(false)} />}
        <aside className={'cbt-side' + (side ? ' open' : '')}>
          <div className="who"><div className="avatar" style={{ background: user.color }}>{(cand || user.name)[0]}</div><div className="flex1"><div className="bold small">{cand || user.name}</div><div className="tiny muted">{paper.sectional ? S.name : 'All sections'}</div></div><button className="btn btn-ghost btn-icon" style={{ display: side ? 'inline-flex' : 'none' }} onClick={() => setSide(false)} aria-label="Close"><X size={16} /></button></div>
          {!practice && <div className="legend">
            <span><i className="pq an" style={{ width: 22, height: 20, display: 'inline-grid', placeItems: 'center', fontSize: 10 }}>{counts.an}</i>Answered</span>
            <span><i className="pq na" style={{ width: 22, height: 20, display: 'inline-grid', placeItems: 'center', fontSize: 10 }}>{counts.na}</i>Not answered</span>
            <span><i className="pq nv" style={{ width: 22, height: 20, display: 'inline-grid', placeItems: 'center', fontSize: 10 }}>{counts.nv}</i>Not visited</span>
            <span><i className="pq mk" style={{ width: 22, height: 22, display: 'inline-grid', placeItems: 'center', fontSize: 10 }}>{counts.mk}</i>Marked</span>
            <span style={{ gridColumn: 'span 2' }}><i className="pq am" style={{ width: 22, height: 22, display: 'inline-grid', placeItems: 'center', fontSize: 10 }}>{counts.am}</i>Answered & marked (will be evaluated)</span>
          </div>}
          <div className="palette">
            {paper.sections.map((s, si) => (
              <div key={s.name} style={{ marginBottom: 14, opacity: paper.sectional && si !== sec ? 0.45 : 1 }}>
                <div className="tiny bold muted mb8" style={{ textTransform: 'uppercase', letterSpacing: '.05em' }}>{s.name}</div>
                <div className="grid-p">{Array.from({ length: s.end - s.start }, (_, j) => { const i = s.start + j; const cls = practice ? (checked[i] ? (answers[i] === paper.questions[i].ans ? 'ok' : 'no') : visited[i] ? 'na' : 'nv') : status(i); return <button key={i} className={`pq ${cls}${i === cur ? ' cur' : ''}`} onClick={() => go(i)} aria-label={`Question ${i + 1}`}>{i + 1}</button>; })}</div>
              </div>
            ))}
          </div>
          <div style={{ padding: 14, borderTop: '1px solid var(--border)' }} className="col">
            <div className="tiny muted hide-sm">Keys: <span className="kbd">1–{q.opts.length}</span> choose · <span className="kbd">→</span> next · <span className="kbd">←</span> back{!practice && <> · <span className="kbd">M</span> mark</>}</div>
            <button className="btn btn-primary" onClick={() => setConfirm(true)}><Send size={15} />{paper.sectional && sec < paper.sections.length - 1 ? 'Submit section' : 'Submit test'}</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { if (window.confirm('Leave this test? Your progress is saved and you can resume it from the dashboard.')) { persist(); done.current = true; onExit(); refresh(); } }}>Save & exit</button>
          </div>
        </aside>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title={paper.sectional && sec < paper.sections.length - 1 ? `Submit ${S.name}?` : 'Submit test?'}>
        <div className="table-wrap"><table className="table"><thead><tr><th>Section</th><th>Answered</th><th>Marked</th><th>Not answered</th></tr></thead><tbody>{paper.sections.map((s, i) => { let m = 0, na = 0; for (let j = s.start; j < s.end; j++) { if (marked[j]) m++; if (answers[j] == null) na++; } return <tr key={s.name}><td className="bold small">{s.name}</td><td>{secCounts[i]}</td><td>{m}</td><td>{na}</td></tr>; })}</tbody></table></div>
        <p className="small muted mt12">{paper.sectional && sec < paper.sections.length - 1 ? 'You cannot return to this section after submitting it.' : 'You will see a detailed report with solutions right after submitting.'}</p>
        <div className="row mt16" style={{ justifyContent: 'flex-end' }}><button className="btn" onClick={() => setConfirm(false)}>Keep working</button>{paper.sectional && sec < paper.sections.length - 1 ? <button className="btn btn-primary" onClick={nextSection}>Next section</button> : <button className="btn btn-primary" onClick={() => submit()}><Send size={15} />Submit</button>}</div>
      </Modal>
      {calc && <Calculator onClose={() => setCalc(false)} />}
      <Modal open={paused} onClose={() => setPaused(false)} title="Test paused"><p className="muted">The timer is stopped. Take a breath.</p><div className="row mt16" style={{ justifyContent: 'flex-end' }}><button className="btn btn-primary" onClick={() => setPaused(false)}><Play size={15} />Resume</button></div></Modal>
      
    </div>
  );
}

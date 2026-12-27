import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Clock, Flag, ChevronLeft, ChevronRight, Eraser, Send, LayoutGrid, X, Pause, Play, CheckCircle2, XCircle, Maximize, Minimize, Calculator as CalcIcon, User as UserIcon, FileText, Info, PanelRightClose, PanelRightOpen, NotebookPen, Star, Circle } from 'lucide-react';
import { useApp } from '../ctx';
import { saveAttempt, type Paper } from '../store';
import { noteGuestMockFinished } from '../guestMock';
import { syncAttempt } from '../sync';
import { scoreAttempt, clock } from '../analysis';
import { subjectName } from '../bank';
import { examById } from '../exams';
import { fmtMark, hashStr } from '../core';
import { uiThemeOf, THEMES, type UiTheme } from '../uiTheme';
import { Modal } from '../ui/kit';
import { QBody, Solution } from '../ui/Solution';
import Instructions, { rollNo } from '../ui/Instructions';
import Calculator from '../ui/Calculator';
import BookmarkBtn from '../ui/Bookmark';
import SaveTypeBtn from '../ui/SaveType';
import { QLangToggle, useQLang } from '../ui/QLang';
import { hasTr, trOf, useI18nVersion, loadLang, langLoaded, FALLBACK_NOTE, type TrLang } from '../i18nQ';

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
  // Time is measured from the clock (not by counting interval ticks): moving to another question restarts the
  // interval, so tick counting lost every partial second and made "time taken" far too small.
  const curRef = useRef(restored?.cur ?? 0); const lastTs = useRef<number | null>(null); const runningRef = useRef(false);
  const flushTime = () => { const now = performance.now(); if (lastTs.current != null && runningRef.current) { const dt = Math.max(0, (now - lastTs.current) / 1000); const i = curRef.current; times.current[i] = (times.current[i] || 0) + dt; } lastTs.current = now; };
  const [remaining, setRemaining] = useState<number[]>(restored?.remaining ?? secTimes);
  const [sec, setSec] = useState(restored?.sec ?? 0); const [cur, setCur] = useState(restored?.cur ?? 0);
  const [sel, setSel] = useState<number | null>(null); const [confirm, setConfirm] = useState(false); const [side, setSide] = useState(false); const [paused, setPaused] = useState(false); const [full, setFull] = useState(false);
  const [elapsed, setElapsed] = useState(0); const [qp, setQp] = useState(false); const [inst, setInst] = useState(false); const [collapsed, setCollapsed] = useState(false); const done = useRef(false);
  const [started, setStarted] = useState(!!restored || paper.practice); const [calc, setCalc] = useState(false); const startedRef = useRef(started); startedRef.current = started;
  const [cand, setCand] = useState(() => (paper.meta?.challenge && isGuest ? localStorage.getItem('lp.challenge.name') || '' : user.name));
  const q = paper.questions[cur]; const S = paper.sections[sec] ?? paper.sections[0];
  const [qlang, setQLang] = useQLang();
  // Translations are fetched only for the chosen language; the other file is fetched only to decide whether to show the toggle.
  const iv = useI18nVersion();
  useEffect(() => { if (qlang !== 'en' && !langLoaded(qlang)) void loadLang(qlang); }, [qlang]);
  const trLang: TrLang | null = qlang === 'en' ? null : qlang;
  const trQ = trLang ? trOf(trLang, q) : null;
  const hasAny = (l: TrLang) => (l === 'te' && (paper.examId || '').startsWith('ap-police-constable')) || paper.questions.some((x) => hasTr(l, x));
  useEffect(() => {
    if (hasAny('te') || hasAny('hi')) return;
    let live = true; const t = setTimeout(() => { void loadLang('te').then(() => { if (live && !hasAny('te') && !langLoaded('hi')) return loadLang('hi'); }); }, 300);
    return () => { live = false; clearTimeout(t); };
  }, [paper, trLang]); // eslint-disable-line
  void iv;
  const trAvailable = hasAny('te') || hasAny('hi');
  const practice = paper.practice;
  const exam0 = paper.examId ? examById(paper.examId) : undefined;
  const theme: UiTheme = exam0 ? uiThemeOf(exam0) : 'tcs-ion'; const TH = THEMES[theme]; const omr = theme === 'upsc-omr' && !practice; const nta = theme === 'nta-cbt' && !practice; const gate = theme === 'gate-cbt' && !practice;
  const [secInfo, setSecInfo] = useState(false); const [pad, setPad] = useState(false); const [scratch, setScratch] = useState(''); const [jump, setJump] = useState('');
  const series = 'ABCD'[hashStr(paper.id) % 4];
  useEffect(() => { setSel(answers[cur]); setVisited((v) => (v[cur] ? v : v.map((x, i) => (i === cur ? true : x)))); }, [cur]); // eslint-disable-line
  const secOf = (i: number) => Math.max(0, paper.sections.findIndex((s) => i >= s.start && i < s.end));

  const submit = useCallback(async (auto = false) => {
    if (done.current) return; flushTime(); done.current = true; runningRef.current = false;
    const summary = scoreAttempt(paper, answers, times.current);
    await saveAttempt(user.id, { summary, paper, answers, times: times.current, marked });
    noteGuestMockFinished(user.id, paper); // a guest's one free full mock counts as used once it is submitted
    syncAttempt(user.id, summary, paper);
    localStorage.removeItem(SK); onExit(); refresh(); nav('report/' + paper.id + (auto ? '?auto=1' : ''));
  }, [answers, marked, paper]); // eslint-disable-line

  // timer
  useEffect(() => {
    curRef.current = cur; // set here (after the previous effect's cleanup flushed time to the previous question)
    runningRef.current = !paused && !done.current && started; lastTs.current = performance.now();
    const t = setInterval(() => {
      if (paused || done.current || !started) return;
      flushTime(); setElapsed(times.current.reduce((a, b) => a + (b || 0), 0));
      if (practice) return;
      setRemaining((r) => { const k = paper.sectional ? sec : 0; const nr = r.slice(); nr[k] = Math.max(0, nr[k] - 1); return nr; });
    }, 1000);
    return () => { flushTime(); clearInterval(t); };
  }, [cur, sec, paused, practice, started]); // eslint-disable-line
  useEffect(() => {
    if (practice || done.current) return; const k = paper.sectional ? sec : 0;
    if (remaining[k] <= 0) { if (paper.sectional && sec < paper.sections.length - 1) { setSec(sec + 1); setCur(paper.sections[sec + 1].start); } else submit(true); }
  }, [remaining]); // eslint-disable-line
  // autosave
  const persist = () => { flushTime(); try { localStorage.setItem(SK, JSON.stringify({ paper, answers, marked, visited, times: times.current, remaining, sec, cur, checked, savedAt: new Date().toISOString() })); } catch { /* storage full */ } };
  const persistRef = useRef(persist); persistRef.current = persist;
  useEffect(() => { const t = setInterval(() => { if (!done.current && startedRef.current) persistRef.current(); }, 4000); return () => clearInterval(t); }, []);
  useEffect(() => { const f = (e: BeforeUnloadEvent) => { if (!done.current) { e.preventDefault(); } }; addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, []);

  const status = (i: number): St => { const a = answers[i] != null; return marked[i] ? (a ? 'am' : 'mk') : a ? 'an' : visited[i] ? 'na' : 'nv'; };
  const go = (i: number) => { if (i < 0 || i >= n) return; const s = secOf(i); if (paper.sectional && s !== sec) return; setCur(i); if (s !== sec) setSec(s); setSide(false); };
  useEffect(() => { document.querySelector('.cbt-secs .on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, [sec]);
  const commit = (val: number | null) => setAnswers((a) => a.map((x, i) => (i === cur ? val : x)));
  const next = () => { if (cur + 1 < (paper.sectional ? S.end : n)) go(cur + 1); else if (!paper.sectional && cur + 1 >= n) setConfirm(true); else if (paper.sectional && sec < paper.sections.length - 1) setConfirm(true); };
  const saveNext = () => { commit(sel); next(); };
  const saveMark = () => { commit(sel); setMarked((m) => m.map((x, i) => (i === cur ? true : x))); next(); };
  /** NTA: "Mark for Review & Next" does not save the current selection; TCS iON / GATE: it saves and marks. */
  const markNext = () => { if (nta) { setMarked((m) => m.map((x, i) => (i === cur ? true : x))); next(); } else saveMark(); };
  const toggleMark = () => setMarked((m) => m.map((x, i) => (i === cur ? !x : x)));
  const bubble = (i: number, k: number) => { if (paper.sectional && secOf(i) !== sec) return; setAnswers((a) => a.map((x, j) => (j === i ? (x === k ? null : k) : x))); setVisited((v) => v.map((x, j) => (j === i ? true : x))); if (i === cur) setSel(answers[i] === k ? null : k); else setCur(i); };
  const clear = () => { setSel(null); commit(null); setMarked((m) => m.map((x, i) => (i === cur ? false : x))); };
  const choose = (k: number) => { if (practice && checked[cur]) return; if (omr) { bubble(cur, k); return; } setSel(k); };
  const check = () => { if (sel == null) return; commit(sel); setChecked((c) => c.map((x, i) => (i === cur ? true : x))); };
  const nextSection = () => { setConfirm(false); if (sec < paper.sections.length - 1) { setRemaining((r) => r.map((x, i) => (i === sec ? 0 : x))); setSec(sec + 1); setCur(paper.sections[sec + 1].start); } };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!started || confirm || calc || (e.target as HTMLElement)?.tagName === 'INPUT') return;
      const d = parseInt(e.key, 10); if (d >= 1 && d <= q.opts.length) choose(d - 1);
      else if (e.key === 'ArrowRight') { practice ? next() : saveNext(); } else if (e.key === 'ArrowLeft') go(cur - 1); else if (e.key.toLowerCase() === 'm' && !practice) { omr ? toggleMark() : markNext(); } else if (e.key === 'Enter' && practice) { checked[cur] ? next() : check(); }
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
  const ex = paper.examId ? examById(paper.examId) : undefined; const shortName = ex?.short || paper.meta?.examName || paper.title;
  const who = cand || user.name; const unsaved = !practice && sel !== answers[cur];
  const secStat = (s: { start: number; end: number }) => { const c = { an: 0, na: 0, nv: 0, mk: 0, am: 0 }; for (let i = s.start; i < s.end; i++) c[status(i)]++; return c; };
  const qpRange = paper.sectional ? [S.start, S.end] : [0, n];
  const lg = (cls: St, v: number, label: React.ReactNode, wide = false) => <span style={wide ? { gridColumn: '1 / -1', alignItems: 'flex-start' } : undefined}><i className={'pq lg ' + cls}>{v}</i>{label}</span>;
  return (
    <div className={'cbt theme-' + theme + (practice ? '' : ' real') + (collapsed ? ' collapsed' : '')} data-ui-theme={theme}>
      <div className="cbt-top">
        {!practice && <div className={"cbt-brand bm-" + theme} aria-hidden="true">{nta ? <><b>NTA</b><span>National Testing Agency</span></> : omr ? <><b>{series}</b><span>Test Booklet Series</span></> : gate ? <><b>CBT</b><span>Virtual Lab</span></> : <><b>iON</b><span>digital assessment</span></>}</div>}
        <div className="flex1" style={{ minWidth: 0 }}>
          <div className="title" title={paper.title}><span className="hide-sm">{paper.title}</span><span className="show-sm">{shortName}{paper.title.includes('(mini)') ? ' (mini)' : ''}</span></div>
          <div className="tiny sub">{practice ? <>{paper.level} · {n} questions · Practice mode (instant feedback)</> : <><span className="es-tag" title="This screen copies the layout of the real exam interface. It is not affiliated with IBPS, SBI, SSC, TCS, NTA, UPSC, IITs or any exam body."><span className="hide-sm">{TH.badge} · exam-style</span><span className="show-sm">{TH.badge}</span></span><span className="hide-sm"> · {paper.level} · {n} questions</span></>}</div>
        </div>
        {trAvailable && <QLangToggle lang={qlang} onChange={setQLang} />}
        {practice ? <div className="timer"><CheckCircle2 size={16} />{practiceScore}/{checked.filter(Boolean).length} · {clock(elapsed)}</div> : <div className={'timer' + (left < 60 ? ' low' : '')} aria-live="polite"><Clock size={16} /><span className="hide-sm">Time Left:&nbsp;</span>{clock(left)}</div>}
        {(paper.meta?.calc || gate) && <button className="btn btn-sm top-btn calc-btn" onClick={() => setCalc((c) => !c)} aria-label="Calculator"><CalcIcon size={16} /><span className="hide-sm">Calculator</span></button>}
        {gate && <button className="btn btn-sm top-btn hide-sm" onClick={() => setPad((c) => !c)} aria-label="Scratchpad"><NotebookPen size={15} />Scratchpad</button>}
        {!practice && !omr && <button className="btn btn-sm top-btn hide-sm" onClick={() => setQp(true)}><FileText size={14} />Question Paper</button>}
        {!practice && !omr && <button className="btn btn-sm top-btn hide-sm" onClick={() => setInst(true)}><Info size={14} />Instructions</button>}
        <button className="btn btn-sm top-btn hide-sm" onClick={() => setPaused(true)}><Pause size={14} />Pause</button>
        <button className="btn btn-sm btn-icon top-btn hide-sm" onClick={toggleFull} aria-label="Full screen">{full ? <Minimize size={15} /> : <Maximize size={15} />}</button>
        <button className="btn btn-sm pal-btn" onClick={() => setSide(true)} aria-label="Question palette"><LayoutGrid size={16} />{cur + 1}/{n}</button>
      </div>
      {nta && <div className="nta-strip"><span><i>Candidate Name</i><b>{who}</b></span><span><i>Exam Name</i><b>{shortName}</b></span><span><i>Subject</i><b>{S.name}</b></span><span className="nta-time"><i>Remaining Time</i><b className={left < 60 ? 'low' : ''}>{clock(left)}</b></span></div>}
      {omr && <div className="omr-strip"><span><b>Test Booklet Series {series}</b> · Roll No. {rollNo(user)}</span><span className="omr-neg"><Circle size={11} />Use blue/black pen only on the sheet — every wrong answer: <b>−{fmtMark(S.neg)}</b>, correct: <b>+{fmtMark(S.pos)}</b>{S.neg === 0 && ' (no negative marking)'}</span><label className="omr-jump">Go to Q <input inputMode="numeric" value={jump} onChange={(e) => setJump(e.target.value.replace(/\D/g, '').slice(0, 3))} onKeyDown={(e) => { if (e.key === 'Enter') { go(Number(jump) - 1); setJump(''); } }} aria-label="Jump to question number" /></label></div>}
      {paper.sections.length > 1 && <div className="cbt-secs">{!practice && <span className="secs-l hide-sm">Sections</span>}{paper.sections.map((s, i) => <button key={s.name} className={i === sec ? 'on' : ''} disabled={paper.sectional && i !== sec} onClick={() => { setSec(i); setCur(s.start); }} title={paper.sectional && i !== sec ? 'Sectional timing: this section is locked' : undefined}>{s.name}<span className="badge cnt">{secCounts[i]}/{s.end - s.start}</span>{paper.sectional && <span className="tiny mono">{clock(remaining[i])}</span>}</button>)}{!practice && <span className="sec-info-wrap"><button className="sec-info" onClick={() => setSecInfo((v) => !v)} aria-label="Section information" aria-expanded={secInfo}><Info size={15} /></button>{secInfo && <div className="sec-pop" role="dialog"><b>{S.name}</b><div>{S.end - S.start} questions · +{fmtMark(S.pos)} / −{fmtMark(S.neg)}</div><div>{paper.sectional && S.time ? 'Section time: ' + Math.round(S.time / 60) + ' min' : 'Total time: ' + paper.minutes + ' min'}</div><div>Answered {secCounts[sec]} of {S.end - S.start}</div><button className="btn btn-sm" onClick={() => setSecInfo(false)}>Close</button></div>}</span>}</div>}
      <div className="cbt-body">
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div className="cbt-q" style={{ flex: 1 }}>
            <div className="qhead">
              {practice ? <div className="row wrap"><span className="bold">Question {cur + 1}</span><BookmarkBtn q={q} label /><SaveTypeBtn q={q} /><span className="badge">{subjectName(q.subject)}</span><span className="badge b-pri">{q.topic}</span>{q.sub !== q.topic && <span className="badge hide-sm">{q.sub}</span>}{q.src === 'ai' && <span className="badge b-ai" title={q.aiv ? 'Answer key confirmed by a second, independent AI pass' : 'Answer key not independently checked'}>AI-generated — verify{q.aiv ? ' · double-checked' : ''}</span>}<span className={'badge ' + (q.d === 1 ? 'b-ok' : q.d === 2 ? 'b-warn' : 'b-bad')}>{['', 'Easy', 'Moderate', 'Hard'][q.d]}</span></div>
                : <div className="row wrap" style={{ gap: 8 }}><span className="bold qno">Question No. {cur + 1}</span><BookmarkBtn q={q} label /><SaveTypeBtn q={q} quiet />{q.src === 'ai' && <span className="badge b-ai" title={q.aiv ? 'Answer key confirmed by a second, independent AI pass' : 'Answer key not independently checked'}>AI-generated — verify</span>}</div>}
              {practice ? <span className="tiny muted mono">Time on this question: {clock(times.current[cur] || 0)}</span>
                : <span className="tiny marks"><span className="hide-sm">Marks for correct answer </span><b className="pos">+{fmtMark(S.pos)}</b><span className="hide-sm"> | Negative marks </span><span className="show-sm"> / </span><b className="neg">−{fmtMark(S.neg)}</b><span className="mono muted q-time" title="Time spent on this question"><Clock size={12} aria-hidden="true" />{clock(times.current[cur] || 0)}</span></span>}
            </div>
            {paper.meta?.aiNote && cur === paper.sections[sec]?.start && <div className="note small mb8 ai-note" role="note">{paper.meta.aiNote}</div>}
            <QBody q={trQ ? { ...q, q: trQ.q } : q} />
            {trLang && trAvailable && langLoaded(trLang) && !trQ && <div className="tiny te-fallback" role="note" lang={trLang}>{FALLBACK_NOTE[trLang]}</div>}
            <div className="opts" role="radiogroup">
              {q.opts.map((o, i) => { let cls = 'opt'; if (isChecked) { if (i === q.ans) cls += ' right'; else if (i === answers[cur]) cls += ' wrong'; } else if (sel === i) cls += ' sel'; return (
                <button key={i} className={cls + (omr ? ' omr-opt' + (answers[cur] === i ? ' filled' : '') : '')} onClick={() => choose(i)} disabled={isChecked} role="radio" aria-checked={omr ? answers[cur] === i : sel === i}>{practice ? <span className="k">{'ABCDE'[i]}</span> : omr ? <span className="omr-lbl">({'abcde'[i]})</span> : <span className="radio" aria-hidden="true" />}<span style={{ whiteSpace: 'pre-wrap' }} lang={trQ ? trLang ?? undefined : undefined}>{trQ ? trQ.opts[i] : o}</span>{isChecked && i === q.ans && <CheckCircle2 size={18} color="var(--ok)" style={{ marginLeft: 'auto' }} />}{isChecked && i === answers[cur] && i !== q.ans && <XCircle size={18} color="var(--bad)" style={{ marginLeft: 'auto' }} />}</button>); })}
            </div>
            {unsaved && !omr && sel != null && <p className="tiny unsaved mt12">Not saved yet — press <b>Save & Next</b> or <b>Mark for Review & Next</b>. As in the real exam, moving away without saving keeps your previous answer.</p>}
            {isChecked && <><div className={'note mt16 ' + (answers[cur] === q.ans ? 'ok' : 'bad')}><div className="bold">{answers[cur] === q.ans ? 'Correct! Well done.' : `Not quite — the answer is ${'ABCDE'[q.ans]}.`}</div></div><Solution q={q} user={answers[cur]} /></>}
          </div>
          <div className="cbt-actions">
            {practice ? <>
              <button className="btn" onClick={() => go(cur - 1)} disabled={cur === 0}><ChevronLeft size={16} />Previous</button>
              <div className="flex1" />
              {!isChecked ? <button className="btn btn-primary" onClick={check} disabled={sel == null}>Check answer</button> : <button className="btn btn-primary" onClick={() => (cur + 1 < n ? go(cur + 1) : setConfirm(true))}>{cur + 1 < n ? <>Next <ChevronRight size={16} /></> : <>Finish <Send size={15} /></>}</button>}
            </> : omr ? <>
              <button className={'btn act-mark' + (marked[cur] ? ' on' : '')} onClick={toggleMark}><Star size={15} /><span className="hide-sm">{marked[cur] ? 'Unmark doubtful' : 'Mark doubtful (revisit)'}</span><span className="show-sm">Doubtful</span></button>
              <button className="btn act-clear" onClick={clear}><Eraser size={15} /><span className="hide-sm">Erase bubble</span><span className="show-sm">Erase</span></button>
              <div className="flex1" />
              <button className="btn" onClick={() => go(cur - 1)} disabled={cur === 0 || (paper.sectional && cur === S.start)}><ChevronLeft size={16} />Previous</button>
              <button className="btn btn-primary act-save" onClick={next}>Next <ChevronRight size={16} /></button>
              <button className="btn act-submit show-sm" onClick={() => setConfirm(true)}><Send size={15} />Submit</button>
            </> : nta ? <>
              <button className="btn btn-primary act-save" onClick={saveNext}>Save &amp; Next</button>
              <button className="btn act-clear" onClick={clear}>Clear</button>
              <button className="btn act-smark" onClick={saveMark}><span className="hide-sm">Save &amp; Mark for Review</span><span className="show-sm">Save &amp; Mark</span></button>
              <button className="btn act-mark" onClick={markNext}><span className="hide-sm">Mark for Review &amp; Next</span><span className="show-sm">Mark &amp; Next</span></button>
              <div className="flex1" />
              <button className="btn hide-sm" onClick={() => go(cur - 1)} disabled={cur === 0 || (paper.sectional && cur === S.start)}><ChevronLeft size={16} />Back</button>
              <button className="btn hide-sm" onClick={() => go(cur + 1)} disabled={cur + 1 >= (paper.sectional ? S.end : n)}>Next<ChevronRight size={16} /></button>
              <button className="btn act-submit" onClick={() => setConfirm(true)}><Send size={15} />Submit</button>
            </> : <>
              <button className="btn act-mark" onClick={markNext}><Flag size={15} /><span className="hide-sm">Mark for Review & Next</span><span className="show-sm">Mark & Next</span></button>
              <button className="btn act-clear" onClick={clear}><Eraser size={15} /><span className="hide-sm">Clear Response</span><span className="show-sm">Clear</span></button>
              <div className="flex1" />
              <button className="btn hide-sm" onClick={() => go(cur - 1)} disabled={cur === 0 || (paper.sectional && cur === S.start)}><ChevronLeft size={16} />Back</button>
              <button className="btn btn-primary act-save" onClick={saveNext}>Save & Next <ChevronRight size={16} /></button>
              <button className="btn act-submit" onClick={() => setConfirm(true)}><Send size={15} />Submit</button>
            </>}
          </div>
        </div>
        {!practice && !omr && <button className="pal-toggle hide-sm" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? 'Show question palette' : 'Hide question palette'} title={collapsed ? 'Show question palette' : 'Hide question palette'}>{collapsed ? <PanelRightOpen size={15} /> : <PanelRightClose size={15} />}</button>}
        {side && <div className="sheet-scrim" onClick={() => setSide(false)} />}
        <aside className={'cbt-side' + (side ? ' open' : '')}>
          <div className="who">{practice ? <div className="avatar" style={{ background: user.color }}>{who[0]}</div> : <div className="photo" aria-label="Candidate photo placeholder"><UserIcon size={30} /></div>}<div className="flex1" style={{ minWidth: 0 }}><div className="bold small">{who}</div>{!practice && <div className="tiny muted">Roll No: {rollNo(user)}</div>}<div className="tiny muted">{paper.sectional ? S.name : 'All sections'}</div></div><button className="btn btn-ghost btn-icon" style={{ display: side ? 'inline-flex' : 'none' }} onClick={() => setSide(false)} aria-label="Close"><X size={16} /></button></div>
          {omr && <div className="omr-sheet" aria-label="OMR answer sheet"><div className="omr-title">OMR ANSWER SHEET<span>Series {series} · {answers.filter((a) => a != null).length}/{n} marked</span></div><div className="omr-grid">{paper.questions.map((qq, i) => { const inSec = !paper.sectional || secOf(i) === sec; return <div key={i} className={'omr-row' + (i === cur ? ' cur' : '') + (marked[i] ? ' dbt' : '') + (inSec ? '' : ' lock')}><button className="omr-no" onClick={() => go(i)} aria-label={'Go to question ' + (i + 1)}>{i + 1}</button>{qq.opts.map((_, k) => <button key={k} className={'bub' + (answers[i] === k ? ' fill' : '')} onClick={() => bubble(i, k)} aria-label={'Question ' + (i + 1) + ' option ' + 'ABCDE'[k]} aria-pressed={answers[i] === k}><span>{'ABCDE'[k]}</span></button>)}</div>; })}</div></div>}
          {!practice && !omr && <div className="legend">
            {lg('an', counts.an, 'Answered')}
            {lg('na', counts.na, 'Not Answered')}
            {lg('nv', counts.nv, 'Not Visited')}
            {lg('mk', counts.mk, 'Marked for Review')}
            {lg('am', counts.am, <b style={{ minWidth: 0, fontWeight: 400, display: 'block' }}>Answered & Marked for Review <em className="muted" style={{ fontStyle: 'normal' }}>(will be considered for evaluation)</em></b>, true)}
          </div>}
          {!omr && <div className="palette">
            {!practice && <div className="pal-head">{paper.sectional || paper.sections.length === 1 ? <>You are viewing <b>{S.name}</b> section</> : 'Choose a question'}</div>}
            {paper.sections.map((s, si) => (
              <div key={s.name} style={{ marginBottom: 14, opacity: paper.sectional && si !== sec ? 0.45 : 1 }}>
                <div className="tiny bold muted mb8" style={{ textTransform: 'uppercase', letterSpacing: '.05em' }}>{s.name}</div>
                <div className="grid-p">{Array.from({ length: s.end - s.start }, (_, j) => { const i = s.start + j; const cls = practice ? (checked[i] ? (answers[i] === paper.questions[i].ans ? 'ok' : 'no') : visited[i] ? 'na' : 'nv') : status(i); return <button key={i} className={`pq ${cls}${i === cur ? ' cur' : ''}`} onClick={() => go(i)} aria-label={`Question ${i + 1}`}>{i + 1}</button>; })}</div>
              </div>
            ))}
          </div>}
          <div style={{ padding: 14, borderTop: '1px solid var(--border)' }} className="col">
            {!practice && !omr && <div className="row" style={{ gap: 8 }}><button className="btn btn-sm flex1" onClick={() => { setQp(true); setSide(false); }}><FileText size={14} />Question Paper</button><button className="btn btn-sm flex1" onClick={() => { setInst(true); setSide(false); }}><Info size={14} />Instructions</button></div>}
            <div className="tiny muted hide-sm">Keys: <span className="kbd">1–{q.opts.length}</span> choose · <span className="kbd">→</span> save & next · <span className="kbd">←</span> back{!practice && <> · <span className="kbd">M</span> mark</>}</div>
            <button className="btn btn-primary submit-btn" onClick={() => setConfirm(true)}><Send size={15} />{paper.sectional && sec < paper.sections.length - 1 ? 'Submit section' : 'Submit'}</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { if (window.confirm('Leave this test? Your progress is saved and you can resume it from the dashboard.')) { persist(); done.current = true; onExit(); refresh(); } }}>Save & exit</button>
          </div>
        </aside>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title={paper.sectional && sec < paper.sections.length - 1 ? `Submit ${S.name}?` : 'Exam summary'}>
        <div className="sum-body"><div className="table-wrap sum-table-wrap"><table className="table sum-table"><thead><tr><th>Section</th><th>Qs</th><th>An&shy;swered</th><th>Not an&shy;swered</th><th>Mark&shy;ed</th><th>Ans. &amp; mark&shy;ed</th><th>Not vis&shy;ited</th></tr></thead><tbody>{paper.sections.map((s, i) => { const c = secStat(s); return <tr key={s.name} className={i === sec ? 'cur' : ''}><td className="bold small">{s.name}</td><td>{s.end - s.start}</td><td>{c.an + c.am}</td><td>{c.na}</td><td>{c.mk}</td><td>{c.am}</td><td>{c.nv}</td></tr>; })}</tbody></table></div>
        <div className="sum-cards">{paper.sections.map((s, i) => { const c = secStat(s); return <div key={s.name} className={'sum-card' + (i === sec ? ' cur' : '')}><div className="sum-card-title">{s.name}</div><dl className="sum-card-grid"><div><dt>Questions</dt><dd>{s.end - s.start}</dd></div><div><dt>Answered</dt><dd>{c.an + c.am}</dd></div><div><dt>Not answered</dt><dd>{c.na}</dd></div><div><dt>Marked for review</dt><dd>{c.mk}</dd></div><div><dt>Answered &amp; marked</dt><dd>{c.am}</dd></div><div><dt>Not visited</dt><dd>{c.nv}</dd></div></dl></div>; })}</div>
        {!practice && <p className="small mt12">Time left: <b className="mono">{clock(left)}</b>{paper.sectional ? ` in ${S.name}` : ''}. Answers you selected but did not save are not counted.</p>}
        <p className="small muted mt8">{paper.sectional && sec < paper.sections.length - 1 ? 'You cannot return to this section after submitting it.' : 'Are you sure you want to submit? You will see your score, sectional analysis and solutions right after.'}</p></div>
        <div className="row mt16 sum-actions" style={{ justifyContent: 'flex-end' }}><button className="btn" onClick={() => setConfirm(false)}>{practice ? 'Keep working' : 'No, go back'}</button>{paper.sectional && sec < paper.sections.length - 1 ? <button className="btn btn-primary" onClick={nextSection}>Yes, next section</button> : <button className="btn btn-primary" onClick={() => submit()}><Send size={15} />Yes, submit</button>}</div>
      </Modal>
      <Modal open={qp} onClose={() => setQp(false)} title={`Question paper${paper.sectional ? ' · ' + S.name : ''}`}>
        <div className="qp-list">{paper.questions.slice(qpRange[0], qpRange[1]).map((x, j) => { const i = qpRange[0] + j; return <button key={i} className="qp-item" onClick={() => { go(i); setQp(false); }}><b>Q{i + 1}.</b> <span>{x.q.length > 220 ? x.q.slice(0, 220) + '…' : x.q}</span></button>; })}</div>
      </Modal>
      <Modal open={inst} onClose={() => setInst(false)} title="Instructions">
        <ul className="small ticks"><li>The timer at the top shows the time left{paper.sectional ? ' in this section' : ''}; the test is submitted automatically when it reaches zero.</li><li><b>Save & Next</b> saves your answer. <b>Mark for Review & Next</b> saves and marks it. <b>Clear Response</b> removes the saved answer.</li><li>Clicking a question number in the palette does <b>not</b> save the answer to the current question.</li><li>Answered & Marked for Review questions are evaluated.</li><li>Marking: +{fmtMark(S.pos)} for a correct answer, −{fmtMark(S.neg)} for a wrong one, 0 for unanswered.</li></ul>
      </Modal>
      {calc && <Calculator onClose={() => setCalc(false)} />}
      <Modal open={pad} onClose={() => setPad(false)} title="Scratchpad (rough work — not saved)"><textarea className="input scratch" value={scratch} onChange={(e) => setScratch(e.target.value)} placeholder="Type your rough work here…" rows={10} aria-label="Scratchpad" /><div className="row mt12" style={{ justifyContent: 'space-between' }}><button className="btn btn-sm" onClick={() => setScratch('')}>Clear</button><button className="btn btn-primary btn-sm" onClick={() => setPad(false)}>Done</button></div></Modal>
      <Modal open={paused} onClose={() => setPaused(false)} title="Test paused"><p className="muted">The timer is stopped. (The real exam has no pause — use it only when you must.)</p><div className="row mt16" style={{ justifyContent: 'flex-end' }}><button className="btn btn-primary" onClick={() => setPaused(false)}><Play size={15} />Resume</button></div></Modal>
    </div>
  );
}

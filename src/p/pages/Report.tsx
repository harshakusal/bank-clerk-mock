import { useEffect, useMemo, useState } from 'react';
import { Trophy, Target, Clock, CheckCircle2, XCircle, MinusCircle, TrendingUp, TrendingDown, Sparkles, Play, BookOpenCheck, Printer, Filter as FilterIcon, ChevronDown, ChevronRight, Lightbulb, AlertTriangle, CalendarDays, Gauge, RotateCcw, Award } from 'lucide-react';
import { useApp } from '../ctx';
import { loadAttempt, loadSummaries, type Attempt } from '../store';
import { weakAreas, strengths, studyPlan, fmtTime, clock } from '../analysis';
import { subjectName } from '../bank';
import { Ring, Bar, Spinner, Empty, accBadge, accColor, Note } from '../ui/kit';
import { ChartBox, PALETTE, gradientFill } from '../ui/charts';
import { QBody, Solution } from '../ui/Solution';
import BookmarkBtn from '../ui/Bookmark';
import SaveTypeBtn from '../ui/SaveType';
import { useLaunch, quickSpec } from '../launch';
import { chat, providerLabel } from '../ai';
import { ChallengeButton, HeadToHead, Leaderboard } from '../ui/ChallengeUI';
import { apiPostResult, apiGet, type Row } from '../api';
import LiveRank from '../ui/LiveRank';
import MistakeCoach from '../ui/MistakeCoach';
import { examKeyOf } from '../cloud';
import { requireAccount, useSignedIn } from '../ui/Gate';
import { waLink } from '../share';
import { CutoffCard, ShareScore } from '../ui/CutoffShare';
import { missedIndices, wrongPaper } from '../wrongq';
import { mistakesSpec } from '../daily';
import { QLangToggle, useQLang } from '../ui/QLang';
import { hasTr, trOf, useI18nVersion, loadLang, langLoaded, FALLBACK_NOTE, type TrLang } from '../i18nQ';
import { challengeFrom, findChallenge, resultOf, saveChallenge, updateChallenge } from '../challenge';

type Tab = 'overview' | 'topics' | 'time' | 'compare' | 'plan' | 'solutions';
export default function Report({ id }: { id: string }) {
  const { user } = useApp(); const [a, setA] = useState<Attempt | null | undefined>(undefined); const [tab, setTab] = useState<Tab>('overview');
  useEffect(() => { loadAttempt(user.id, id).then(setA); }, [user.id, id]);
  if (a === undefined) return <Spinner label="Loading report…" />;
  if (!a) { const s = loadSummaries(user.id).find((x) => x.id === id); return <div className="card"><Empty icon={<Target size={20} />} title="Report not found on this device" text={s ? 'The summary exists but the full attempt was cleared from browser storage.' : 'This attempt may belong to another profile or browser.'} action={<a className="btn btn-primary btn-sm" href="#/analytics?tab=history">View history</a>} /></div>; }
  return <ReportView a={a} tab={tab} setTab={setTab} />;
}

function ReportView({ a, tab, setTab }: { a: Attempt; tab: Tab; setTab: (t: Tab) => void }) {
  const signedIn = useSignedIn();
  const { user, isGuest, startPaper } = useApp(); const { launch, busy } = useLaunch();
  const missed = useMemo(() => missedIndices(a), [a]);
  const reattempt = () => { if (!missed.length) return; startPaper(wrongPaper(missed.map((i) => p.questions[i]), 'Re-Attempt Wrong Questions · ' + p.title, p.examId)); }; const s = a.summary; const p = a.paper;
  const myName = (isGuest ? localStorage.getItem('lp.challenge.name') : user.name) || user.name;
  const ch = p.meta?.challenge ? findChallenge(p.meta.challenge) : undefined; const them = ch?.chain[ch.chain.length - 1]; const me = useMemo(() => resultOf(a, myName), [a, myName]);
  useEffect(() => { if (ch && !ch.mine) saveChallenge({ ...ch, mine: me }); }, []); // eslint-disable-line
  const [board, setBoard] = useState<Row[] | null>(ch?.board ?? null); const [syncErr, setSyncErr] = useState(false);
  useEffect(() => {
    if (!ch?.sid) return; let live = true; const sid = ch.sid;
    const job = ch.role === 'received' && ch.postedFor !== s.id ? apiPostResult(sid, me).then((rows) => { updateChallenge(ch.key, ch.role, { postedFor: s.id, board: rows, mine: me }); return rows; }) : apiGet(sid).then((x) => x.leaderboard);
    job.then((rows) => { if (live) { setBoard(rows); setSyncErr(false); } }).catch(() => { if (live) setSyncErr(true); });
    return () => { live = false; };
  }, [ch?.sid, s.id]); // eslint-disable-line
  const weak = useMemo(() => weakAreas(s), [s]); const strong = useMemo(() => strengths(s), [s]);
  const past = useMemo(() => loadSummaries(user.id).filter((x) => x.key === s.key && x.at <= s.at), [user.id, s]);
  const prev = past.length > 1 ? past[past.length - 2] : null;
  const lost = Math.round(a.paper.sections.reduce((acc, sec) => { let w = 0; for (let i = sec.start; i < sec.end; i++) { const x = a.answers[i]; if (x != null && x !== a.paper.questions[i].ans) w++; } return acc + w * sec.neg; }, 0) * 100) / 100;
  const pct = s.max ? Math.max(0, (s.score / s.max) * 100) : 0;
  const avgT = s.attempted ? s.timeSec / Math.max(1, s.total) : 0;
  const verdict = s.total > 0 && s.attempted / s.total < 0.5 ? ['Keep going', `You attempted ${s.attempted} of ${s.total} questions. Attempt more of the paper next time to get a fair picture of your score.`] : s.accuracy >= 85 && s.attempted / s.total > 0.8 ? ['Excellent', 'Exam-ready performance. Push difficulty to Hard.'] : s.accuracy >= 70 ? ['Good', 'Solid. Fix the weak topics below to move up.'] : s.accuracy >= 50 ? ['Fair', 'Accuracy is costing marks. Slow down on unfamiliar types and learn the methods.'] : ['Needs work', 'Go back to Learn for the weak topics, then use Practice mode before the next mock.'];
  const practiceWeak = () => launch(quickSpec('Weak-topic practice', weak.slice(0, 6).map((w) => ({ subject: w.subject, topics: [w.topic] })), 15, 'Moderate', 0, { practice: true, kind: 'practice', key: 'weak:' + s.key }));
  const retake = () => launch({ title: p.title, kind: p.kind === 'practice' ? 'practice' : p.kind, examId: p.examId, key: p.key, level: p.level, minutes: p.minutes, sectional: p.sectional, practice: p.practice, engine: p.questions.every((q) => q.src === 'rrb'), topicKey: p.topicKey, sections: p.sections.map((x) => ({ name: x.name, count: x.end - x.start, from: Array.from(new Set(p.questions.slice(x.start, x.end).map((q) => q.subject + '|' + q.topic))).map((k) => ({ subject: k.split('|')[0], topics: [k.split('|')[1]] })), time: x.time, pos: x.pos, neg: x.neg })) });
  return (
    <div className="stack">
      {busy && <div className="modal-bg"><div className="modal" style={{ maxWidth: 340 }}><Spinner label="Building your test…" /></div></div>}
      <div className="card" style={{ padding: 24 }}>
        <div className="row wrap" style={{ gap: 28, alignItems: 'center' }}>
          <Ring value={pct} label={s.score} sub={`of ${s.max}`} />
          <div className="flex1" style={{ minWidth: 260 }}>
            <div className="row wrap"><span className="badge b-pri">{s.kind === 'conquer' ? 'Mastery test' : s.kind === 'practice' ? 'Practice' : 'Test report'}</span><span className="badge">{s.level}</span><span className="badge">{new Date(s.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>{s.kind === 'conquer' && <span className={'badge ' + (s.passed ? 'b-ok' : 'b-bad')}>{s.passed ? 'Topic conquered!' : 'Not yet — need 80%'}</span>}</div>
            {p.meta?.freshness && !p.meta?.challenge && <p className="small mt8 mb0 fresh-pill" data-freshness>{p.meta.freshness.repeated === 0 ? <span className="badge b-ok">100% Fresh · No Repeats</span> : <span className="badge b-warn">Pool cycled for {p.meta.freshness.repeated} static question{p.meta.freshness.repeated === 1 ? '' : 's'} — all others 100% fresh</span>}</p>}
            <h1 className="mt8" style={{ fontSize: 26 }}>{s.title}</h1>
            <p className="mt8"><b>{verdict[0]}.</b> <span className="muted">{verdict[1]}</span></p>
            {s.wrong > 0 && lost > 0 && <p className="tiny muted mt8 neg-note">{s.wrong} wrong answer{s.wrong > 1 ? 's' : ''} cost {lost} mark{lost === 1 ? '' : 's'} in negative marking.</p>}
            <div className="row wrap mt16 no-print">
              <button className="btn btn-primary" onClick={() => setTab('plan')}><CalendarDays size={16} />Study plan</button>
              {weak.length > 0 && <button className="btn btn-soft" onClick={practiceWeak}><BookOpenCheck size={16} />Practise weak topics</button>}
              <button className="btn" onClick={retake}><RotateCcw size={15} />New paper, same setup</button>
              {missed.length > 0 && <button className="btn btn-reattempt" onClick={reattempt} data-reattempt-wrong><RotateCcw size={15} />Re-Attempt Wrong Questions ({missed.length})</button>}
              {missed.length > 0 && <button className="btn btn-soft" disabled={busy} onClick={() => { const sp = mistakesSpec(a); if (sp) void launch(sp); }} data-practise-mistakes><Target size={15} />Practise these mistakes</button>}
              {!p.practice && <ChallengeButton make={(nm) => challengeFrom(a, nm || myName, ch?.chain ?? [])} label={them ? 'Challenge back' : 'Challenge a friend'} />}
              <button className="btn btn-ghost" onClick={() => print()}><Printer size={15} />Print</button>
            </div>
          </div>
        </div>
        <div className="grid g4 mt24">
          {[[<CheckCircle2 key="a" />, 'var(--ok)', s.correct, 'Correct'], [<XCircle key="b" />, 'var(--bad)', s.wrong, 'Wrong'], [<MinusCircle key="c" />, 'var(--muted)', s.skipped, 'Skipped'], [<Target key="d" />, 'var(--primary)', s.accuracy + '%', 'Accuracy'], [<Clock key="e" />, '#0ea5e9', fmtTime(s.timeSec), 'Time taken'], [<Gauge key="f" />, '#f59e0b', Math.round(avgT) + 's', 'Avg per question'], [<Trophy key="g" />, '#d946ef', Math.round((s.attempted / Math.max(1, s.total)) * 100) + '%', 'Attempt rate'], [prev ? (s.score >= prev.score ? <TrendingUp key="h" /> : <TrendingDown key="h" />) : <Award key="h" />, prev ? (s.score >= prev.score ? 'var(--ok)' : 'var(--bad)') : '#8b5cf6', prev ? (s.score - prev.score >= 0 ? '+' : '') + (Math.round((s.score - prev.score) * 100) / 100) : 'First', prev ? 'vs last attempt' : 'attempt of this test']].map(([ic, c, v, l], i) => (
            <div key={i} className="kpi" style={{ padding: 12, borderRadius: 14, background: 'var(--surface-2)' }}><div style={{ color: c as string }}>{ic}</div><div><div className="v" style={{ fontSize: 21 }}>{v}</div><div className="l">{l}</div></div></div>))}
        </div>
      </div>
      {!signedIn && isGuest && <div className="card no-print guest-save row between wrap" data-guest-save style={{ gap: 12, borderColor: 'color-mix(in srgb, var(--primary) 35%, transparent)' }}><div className="small"><b>Your result is saved on this device.</b> <span className="muted">Sign up free to save this result and keep practising — it moves into your account automatically.</span></div><button className="btn btn-soft btn-sm" onClick={() => requireAccount('Saving this result and keeping your practice history')}>Sign up free to save this result and keep practising</button></div>}
      {s.max > 0 && <CutoffCard s={s} />}
      {s.max > 0 && <ShareScore s={s} />}
      {signedIn && s.total > 0 && s.max > 0 && (s.kind === 'exam' || s.kind === 'custom' || s.kind === 'daily') && <LiveRank exam={examKeyOf(s)} pct={pct} level={s.level} />}
      {signedIn ? <MistakeCoach a={a} /> : <div className="card no-print row between wrap" style={{ gap: 10 }}><div className="small"><b>AI Mistake Coach, Live Rank and cloud sync</b> need a free account.</div><button className="btn btn-primary btn-sm" onClick={() => requireAccount('AI Mistake Coach and Live Rank')}>Create Free Account / Log In</button></div>}
      {them && <HeadToHead them={them} me={me} />}
      {ch && <div className="card">
        <div className="card-head"><h3><Trophy size={18} />Challenge leaderboard</h3>{ch.sid && !syncErr && <span className="badge b-ok">Live</span>}</div>
        {ch.sid && !syncErr ? (board ? <><Leaderboard rows={board} meName={me.name} /><p className="tiny muted mt8 m0">Your result was sent to {them?.name || 'the challenger'} automatically.</p></> : <Spinner label="Sending your result…" />)
          : <div className="col" style={{ gap: 10 }}><p className="small muted m0">{ch.sid ? 'Couldn’t reach the server.' : 'This is an offline challenge link.'} Send your score to {them?.name || 'your friend'}:</p><a className="btn btn-primary" href={waLink(`I scored ${me.score}/${me.max} (${me.accuracy}% accuracy, ${Math.round(me.time / 60)} min) on your challenge "${ch.title}"!`, '')} target="_blank" rel="noopener">Send my result on WhatsApp</a></div>}
      </div>}
      {a.paper.meta?.aiNote && <div className="note small ai-note" role="note">{a.paper.meta.aiNote}</div>}
      <div className="tabs no-print">{([['overview', 'Overview'], ['topics', 'Topics & subtopics'], ['time', 'Time analysis'], ['compare', 'Compare'], ['plan', 'Weak areas & plan'], ['solutions', 'Solutions']] as [Tab, string][]).map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'overview' && <Overview a={a} weak={weak} strong={strong} />}
      {tab === 'topics' && <Topics a={a} />}
      {tab === 'time' && <TimeTab a={a} />}
      {tab === 'compare' && <Compare a={a} past={past} />}
      {tab === 'plan' && <Plan a={a} weak={weak} strong={strong} onPractice={practiceWeak} />}
      {tab === 'solutions' && <Solutions a={a} />}
    </div>
  );
}

function Overview({ a, weak, strong }: { a: Attempt; weak: ReturnType<typeof weakAreas>; strong: ReturnType<typeof strengths> }) {
  const s = a.summary;
  const showT = s.kind === 'exam' && s.sections.length > 1;
  const byD = [1, 2, 3].map((d) => { let n = 0, c = 0, w = 0; a.paper.questions.forEach((q, i) => { if (q.d !== d) return; n++; const x = a.answers[i]; if (x == null) return; if (x === q.ans) c++; else w++; }); return { d, n, c, w }; }).filter((x) => x.n);
  const bySub = Object.values(s.topics.reduce((m, t) => { const k = t.subject; const x = (m[k] ||= { k, c: 0, w: 0, n: 0 }); x.c += t.correct; x.w += t.wrong; x.n += t.total; return m; }, {} as Record<string, { k: string; c: number; w: number; n: number }>));
  return (
    <div className="grid g2">
      <div className="card"><div className="card-head"><h3>Section-wise</h3></div>
        <div className="table-wrap"><table className="table sec-table"><thead><tr><th>Section</th><th>Score</th>{showT && <th title="Rule of thumb: about 35% of the section's marks. Not an official cutoff."><span className="hide-sm">Est. target*</span><span className="show-sm">Target*</span></th>}<th>✓ / ✗ / –</th><th><span className="hide-sm">Accuracy</span><span className="show-sm">Acc.</span></th><th className="sec-time">Time</th></tr></thead><tbody>{s.sections.map((x) => { const acc = x.attempted ? (x.correct / x.attempted) * 100 : 0; const tg = Math.round(x.max * 0.35 * 4) / 4; return <tr key={x.name}><td className="bold small">{x.name}</td><td className="mono">{x.score}/{x.max}</td>{showT && <td className="small sec-tg"><span className="mono">{tg}</span> <span className={'badge ' + (x.score >= tg ? 'b-ok' : 'b-bad')}>{x.score >= tg ? 'Cleared' : 'Below'}</span></td>}<td className="small"><span style={{ color: 'var(--ok)' }}>{x.correct}</span> / <span style={{ color: 'var(--bad)' }}>{x.wrong}</span> / {x.total - x.attempted}</td><td><span className={'badge ' + accBadge(acc)}>{acc.toFixed(0)}%</span></td><td className="small sec-time">{fmtTime(x.timeSec)}</td></tr>; })}</tbody></table></div>
        {showT && <p className="tiny muted mt8">* Estimated target = about 35% of each section's marks, a rule of thumb for clearing sectional cutoffs. It is <b>not</b> an official cutoff — real cutoffs change every year.</p>}
        {byD.length > 1 && <div className="mt12"><div className="small bold mb8">By difficulty</div><div className="row wrap" style={{ gap: 8 }}>{byD.map((x) => <span key={x.d} className={'badge ' + (x.d === 1 ? 'b-ok' : x.d === 2 ? 'b-warn' : 'b-bad')}>{['', 'Easy', 'Moderate', 'Hard'][x.d]}: {x.c}/{x.n} correct{x.w ? ` · ${x.w} wrong` : ''}</span>)}</div></div>}
      </div>
      <div className="card"><div className="card-head"><h3>Answer split</h3></div><ChartBox height={240} config={{ type: 'doughnut', data: { labels: ['Correct', 'Wrong', 'Skipped'], datasets: [{ data: [s.correct, s.wrong, s.skipped], backgroundColor: ['#10b981', '#ef4444', '#cbd5e1'], borderWidth: 0 }] }, options: { cutout: '68%' } as never }} /></div>
      <div className="card"><div className="card-head"><h3>Subject accuracy</h3></div><ChartBox height={Math.max(180, bySub.length * 44)} config={{ type: 'bar', data: { labels: bySub.map((x) => subjectName(x.k)), datasets: [{ label: 'Accuracy %', data: bySub.map((x) => (x.c + x.w ? Math.round((x.c / (x.c + x.w)) * 100) : 0)), backgroundColor: bySub.map((_, i) => PALETTE[i % PALETTE.length]), borderRadius: 8, maxBarThickness: 26 }] }, options: { indexAxis: 'y', scales: { x: { min: 0, max: 100 } } } as never }} /></div>
      <div className="card"><div className="card-head"><h3>Strengths & weak spots</h3></div>
        <div className="small bold mb8" style={{ color: 'var(--ok)' }}>Strong</div>
        {strong.length ? <div className="row wrap">{strong.slice(0, 8).map((t) => <span key={t.sub + t.topic} className="badge b-ok">{t.sub} · {t.correct}/{t.attempted}</span>)}</div> : <p className="small muted">Score 80%+ on a topic (2+ questions) to see it here.</p>}
        <div className="small bold mb8 mt16" style={{ color: 'var(--bad)' }}>Needs work</div>
        {weak.length ? <div className="row wrap">{weak.slice(0, 10).map((t) => <a key={t.sub + t.topic} className="badge b-bad" href={`#/topic/${t.subject}/${encodeURIComponent(t.topic)}`}>{t.sub} · {t.acc.toFixed(0)}%</a>)}</div> : <p className="small muted">No weak topics in this attempt. 🎯</p>}
      </div>
    </div>
  );
}

function Topics({ a }: { a: Attempt }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const topics = Object.values(a.summary.topics.reduce((m, t) => { const k = t.subject + '|' + t.topic; const x = (m[k] ||= { subject: t.subject, topic: t.topic, total: 0, attempted: 0, correct: 0, wrong: 0, timeSec: 0, subs: [] as typeof a.summary.topics }); x.total += t.total; x.attempted += t.attempted; x.correct += t.correct; x.wrong += t.wrong; x.timeSec += t.timeSec; x.subs.push(t); return m; }, {} as Record<string, { subject: string; topic: string; total: number; attempted: number; correct: number; wrong: number; timeSec: number; subs: typeof a.summary.topics }>)).sort((x, y) => x.correct / Math.max(1, x.attempted) - y.correct / Math.max(1, y.attempted));
  return (
    <div className="card"><div className="card-head"><h3>Topic & subtopic accuracy</h3><span className="small muted">Weakest first · click a topic for subtopics</span></div>
      <div className="table-wrap"><table className="table"><thead><tr><th>Topic</th><th>Qs</th><th>✓ / ✗ / –</th><th style={{ width: '28%' }}>Accuracy</th><th>Avg time</th><th></th></tr></thead><tbody>
        {topics.map((t) => { const acc = t.attempted ? (t.correct / t.attempted) * 100 : 0; const k = t.subject + t.topic; return [
          <tr key={k} className="click" onClick={() => setOpen((o) => ({ ...o, [k]: !o[k] }))}><td><div className="row" style={{ gap: 6 }}>{t.subs.length > 1 ? (open[k] ? <ChevronDown size={15} /> : <ChevronRight size={15} />) : <span style={{ width: 15 }} />}<div><div className="bold small">{t.topic}</div><div className="tiny muted">{subjectName(t.subject)}</div></div></div></td><td>{t.total}</td><td className="small"><span style={{ color: 'var(--ok)' }}>{t.correct}</span> / <span style={{ color: 'var(--bad)' }}>{t.wrong}</span> / {t.total - t.attempted}</td><td><div className="row"><div className="flex1"><Bar value={acc} color={accColor(acc)} h={7} /></div><span className="small bold mono" style={{ width: 40 }}>{acc.toFixed(0)}%</span></div></td><td className="small">{Math.round(t.timeSec / t.total)}s</td><td><a className="btn btn-sm btn-ghost" onClick={(e) => e.stopPropagation()} href={`#/topic/${t.subject}/${encodeURIComponent(t.topic)}`}>Learn</a></td></tr>,
          ...(open[k] ? t.subs.map((x) => { const sa = x.attempted ? (x.correct / x.attempted) * 100 : 0; return <tr key={k + x.sub} style={{ background: 'var(--surface-2)' }}><td style={{ paddingLeft: 40 }} className="small">{x.sub}</td><td className="small">{x.total}</td><td className="small">{x.correct} / {x.wrong} / {x.total - x.attempted}</td><td><div className="row"><div className="flex1"><Bar value={sa} color={accColor(sa)} h={5} /></div><span className="tiny bold mono" style={{ width: 40 }}>{sa.toFixed(0)}%</span></div></td><td className="small">{Math.round(x.timeSec / x.total)}s</td><td /></tr>; }) : []),
        ]; })}
      </tbody></table></div>
    </div>
  );
}

function TimeTab({ a }: { a: Attempt }) {
  const qs = a.paper.questions; const t = a.times; const avg = t.reduce((x, y) => x + y, 0) / Math.max(1, t.length);
  const slow = qs.map((q, i) => ({ q, i, t: t[i] || 0, ok: a.answers[i] === q.ans, skip: a.answers[i] == null })).sort((x, y) => y.t - x.t).slice(0, 8);
  const wastedWrong = qs.reduce((acc, q, i) => acc + (a.answers[i] != null && a.answers[i] !== q.ans ? t[i] || 0 : 0), 0);
  return (
    <div className="stack">
      <div className="card"><div className="card-head"><h3>Time per question</h3><span className="small muted">Green correct · red wrong · grey skipped · line = your average ({Math.round(avg)}s)</span></div>
        <ChartBox height={260} config={{ type: 'bar', data: { labels: qs.map((_, i) => String(i + 1)), datasets: [{ label: 'Seconds', data: t.map((x) => x || 0), backgroundColor: qs.map((q, i) => (a.answers[i] == null ? '#cbd5e1' : a.answers[i] === q.ans ? '#10b981' : '#ef4444')), borderRadius: 4 }, { type: 'line' as never, label: 'Average', data: qs.map(() => Math.round(avg)), borderColor: '#8b5cf6', borderDash: [6, 4], pointRadius: 0, borderWidth: 2 } as never] }, options: { plugins: { legend: { display: false } }, scales: { x: { ticks: { maxTicksLimit: 25 } } } } as never }} />
      </div>
      <div className="grid g2">
        <div className="card"><div className="card-head"><h3>Slowest questions</h3></div><div className="col" style={{ gap: 8 }}>{slow.map((x) => <div key={x.i} className="row small"><span className="badge">{'Q' + (x.i + 1)}</span><span className="flex1" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.q.topic} · {x.q.sub}</span><span className="mono bold">{clock(x.t)}</span>{x.skip ? <span className="badge">skipped</span> : x.ok ? <CheckCircle2 size={16} color="var(--ok)" /> : <XCircle size={16} color="var(--bad)" />}</div>)}</div></div>
        <div className="card"><div className="card-head"><h3>Time insights</h3></div><ul className="ticks small">
          <li>Average time per question: <b>{Math.round(avg)}s</b>{a.paper.minutes ? ` (time budget was ${Math.round((a.paper.minutes * 60) / qs.length)}s per question)` : ''}.</li>
          <li>Time spent on questions you got wrong: <b>{fmtTime(wastedWrong)}</b>{wastedWrong > 120 ? ' — that time could have gone to easier questions.' : '.'}</li>
          <li>{slow[0] && slow[0].t > avg * 2.5 ? `Q${slow[0].i + 1} took ${Math.round(slow[0].t / Math.max(1, avg))}× your average. In the real exam, skip and return if a question crosses 2× the average.` : 'No extreme time sinks — good pacing.'}</li>
          <li>Tip: do a first pass answering only the questions you are sure about, mark the rest, then come back.</li>
        </ul></div>
      </div>
    </div>
  );
}

function Compare({ a, past }: { a: Attempt; past: ReturnType<typeof loadSummaries> }) {
  if (past.length < 2) return <div className="card"><Empty icon={<TrendingUp size={20} />} title="No earlier attempts of this test" text="Take this test again (a fresh paper is generated each time) and your progress will be compared here." /></div>;
  const last = past.slice(-10); const prev = past[past.length - 2]; const s = a.summary;
  const topicDelta = s.topics.map((t) => { const pt = prev.topics.filter((x) => x.topic === t.topic && x.subject === t.subject); const pc = pt.reduce((x, y) => x + y.correct, 0), pa = pt.reduce((x, y) => x + y.attempted, 0); return { topic: t.topic, now: t.attempted ? (t.correct / t.attempted) * 100 : 0, before: pa ? (pc / pa) * 100 : null }; }).filter((x) => x.before != null);
  return (
    <div className="grid g2">
      <div className="card span2"><div className="card-head"><h3>Score & accuracy trend (last {last.length})</h3></div><ChartBox height={260} config={{ type: 'line', data: { labels: last.map((x) => new Date(x.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })), datasets: [{ label: 'Score %', data: last.map((x) => Math.round((Math.max(0, x.score) / Math.max(1, x.max)) * 100)), borderColor: '#6366f1', backgroundColor: gradientFill() as never, fill: true, tension: 0.35, pointRadius: 4 }, { label: 'Accuracy %', data: last.map((x) => x.accuracy), borderColor: '#d946ef', tension: 0.35, pointRadius: 3 }] }, options: { scales: { y: { min: 0, max: 100 } } } as never }} /></div>
      <div className="card"><div className="card-head"><h3>This vs previous</h3></div><div className="table-wrap"><table className="table"><thead><tr><th>Metric</th><th>Previous</th><th>Now</th></tr></thead><tbody>{[['Score', prev.score, s.score], ['Accuracy %', prev.accuracy, s.accuracy], ['Attempted', prev.attempted, s.attempted], ['Wrong', prev.wrong, s.wrong], ['Time (min)', Math.round(prev.timeSec / 6) / 10, Math.round(s.timeSec / 6) / 10]].map(([l, x, y]) => { const better = l === 'Wrong' || l === 'Time (min)' ? (y as number) <= (x as number) : (y as number) >= (x as number); return <tr key={l as string}><td className="small bold">{l}</td><td className="mono">{x}</td><td className="mono" style={{ color: better ? 'var(--ok)' : 'var(--bad)', fontWeight: 700 }}>{y}</td></tr>; })}</tbody></table></div></div>
      <div className="card"><div className="card-head"><h3>Topic changes</h3></div>{topicDelta.length ? <div className="col" style={{ gap: 8 }}>{topicDelta.slice(0, 10).map((t) => <div key={t.topic} className="row small"><span className="flex1">{t.topic}</span><span className="mono muted">{t.before!.toFixed(0)}%</span>→<span className="mono bold" style={{ color: t.now >= t.before! ? 'var(--ok)' : 'var(--bad)' }}>{t.now.toFixed(0)}%</span></div>)}</div> : <p className="small muted">Topics differ between the two papers.</p>}</div>
    </div>
  );
}

function Plan({ a, weak, strong, onPractice }: { a: Attempt; weak: ReturnType<typeof weakAreas>; strong: ReturnType<typeof strengths>; onPractice: () => void }) {
  const plan = studyPlan(weak, strong); const [ai, setAi] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  async function coach() {
    setBusy(true); setErr('');
    const s = a.summary; const brief = `Test: ${s.title} (${s.level}). Score ${s.score}/${s.max}, accuracy ${s.accuracy}%, attempted ${s.attempted}/${s.total}, time ${Math.round(s.timeSec / 60)} min. Weak: ${weak.slice(0, 6).map((w) => `${w.topic} > ${w.sub} (${w.acc.toFixed(0)}%, ${w.reason})`).join('; ') || 'none'}. Strong: ${strong.slice(0, 4).map((x) => x.sub).join(', ') || 'none'}.`;
    try { setAi(await chat([{ role: 'system', content: 'You are a friendly, practical exam coach for Indian competitive exams. Use simple English. Be specific and actionable. No markdown tables. Keep under 220 words.' }, { role: 'user', content: brief + '\nGive: 1) a 2-line diagnosis, 2) for each weak topic one concrete method or shortcut to fix it, 3) an exam-time strategy tip.' }], { timeoutMs: 60000 })); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  return (
    <div className="stack">
      {weak.length ? <div className="grid g2">{weak.slice(0, 6).map((w) => (
        <div key={w.topic + w.sub} className="card">
          <div className="row between"><div><div className="bold">{w.topic} <span className="muted small">› {w.sub}</span></div><div className="tiny muted">{subjectName(w.subject)} · {w.attempted}/{w.total} attempted</div></div><span className={'badge ' + accBadge(w.acc)}>{w.reason}</span></div>
          <ul className="ticks small mt12">{w.fix.map((f, i) => <li key={i}>{f}</li>)}</ul>
          <div className="row mt12"><a className="btn btn-sm btn-soft" href={`#/topic/${w.subject}/${encodeURIComponent(w.topic)}`}><BookOpenCheck size={14} />Learn</a><a className="btn btn-sm" href={`#/topic/${w.subject}/${encodeURIComponent(w.topic)}?tab=practice`}><Play size={14} />Practice</a></div>
        </div>))}</div> : <Note kind="ok">No weak areas in this attempt. Increase difficulty or take a full mock next.</Note>}
      {weak.length > 0 && <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} onClick={onPractice}><BookOpenCheck size={16} />Start a 15-question practice set on these topics</button>}
      <div className="card"><div className="card-head"><h3><CalendarDays size={18} />Your 7-day plan</h3></div><div className="col" style={{ gap: 10 }}>{plan.map((d) => <div key={d.day} className="plan-day"><div className="d">{d.day}</div><div className="flex1"><div className="bold small">{d.focus}</div><ul className="ticks small" style={{ marginTop: 4 }}>{d.tasks.map((t, i) => <li key={i}>{t}</li>)}</ul></div></div>)}</div></div>
      <div className="card" style={{ background: 'var(--grad-soft), var(--surface)' }}>
        <div className="card-head"><h3><Sparkles size={18} color="#d946ef" />AI coach</h3><span className="tiny muted">{providerLabel()}</span></div>
        {ai ? <div className="small" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{ai}</div> : <p className="small muted">Get personalised advice on how to fix these exact weak areas. Only your score summary (no personal data) is sent to the AI.</p>}
        {err && <Note kind="bad" style={{ marginTop: 10 }}>{err} The plan above is still fully available offline.</Note>}
        <button className="btn btn-primary btn-sm mt12" onClick={coach} disabled={busy}>{busy ? <><span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />Thinking…</> : <><Lightbulb size={14} />{ai ? 'Ask again' : 'Get AI advice'}</>}</button>
      </div>
    </div>
  );
}

function Solutions({ a }: { a: Attempt }) {
  const [f, setF] = useState<'all' | 'wrong' | 'skipped' | 'correct' | 'marked'>('all'); const [topic, setTopic] = useState('');
  const qs = a.paper.questions.map((q, i) => ({ q, i, ans: a.answers[i], t: a.times[i] || 0, m: a.marked[i] }));
  const list = qs.filter((x) => (f === 'all' || (f === 'wrong' && x.ans != null && x.ans !== x.q.ans) || (f === 'skipped' && x.ans == null) || (f === 'correct' && x.ans === x.q.ans) || (f === 'marked' && x.m)) && (!topic || x.q.topic === topic));
  const topics = Array.from(new Set(a.paper.questions.map((q) => q.topic)));
  const [qlang, setQLang] = useQLang();
  const iv = useI18nVersion();
  useEffect(() => { if (qlang !== 'en' && !langLoaded(qlang)) void loadLang(qlang); }, [qlang]);
  const trLang: TrLang | null = qlang === 'en' ? null : qlang;
  const hasAny = (l: TrLang) => (l === 'te' && (a.paper.examId || '').startsWith('ap-police-constable')) || a.paper.questions.some((x) => hasTr(l, x));
  useEffect(() => {
    if (hasAny('te') || hasAny('hi')) return;
    let live = true; const t = setTimeout(() => { void loadLang('te').then(() => { if (live && !hasAny('te') && !langLoaded('hi')) return loadLang('hi'); }); }, 300);
    return () => { live = false; clearTimeout(t); };
  }, [a, trLang]); // eslint-disable-line
  void iv;
  const teAvailable = hasAny('te') || hasAny('hi');
  const shownPassages = new Set<string>();
  return (
    <div>
      <div className="card row wrap" style={{ padding: 12 }}><FilterIcon size={16} className="muted" />{(['all', 'wrong', 'skipped', 'correct', 'marked'] as const).map((k) => <span key={k} className={'chip' + (f === k ? ' on' : '')} onClick={() => setF(k)}>{k[0].toUpperCase() + k.slice(1)} · {qs.filter((x) => k === 'all' || (k === 'wrong' && x.ans != null && x.ans !== x.q.ans) || (k === 'skipped' && x.ans == null) || (k === 'correct' && x.ans === x.q.ans) || (k === 'marked' && x.m)).length}</span>)}<select className="select" style={{ width: 'auto', marginLeft: 'auto' }} value={topic} onChange={(e) => setTopic(e.target.value)}><option value="">All topics</option>{topics.map((t) => <option key={t}>{t}</option>)}</select>{teAvailable && <QLangToggle lang={qlang} onChange={setQLang} className="qlang-light" />}</div>
      <div className="mt16">{list.map(({ q, i, ans, t }) => { const pk = q.passage || q.table?.title || ''; const showP = pk && !shownPassages.has(pk); if (pk) shownPassages.add(pk); return (
        <div key={i} className="qcard">
          <div className="row between wrap mb8"><div className="row wrap"><span className="bold">Q{i + 1}</span><BookmarkBtn q={q} label /><SaveTypeBtn q={q} /><span className="badge b-pri">{q.topic}</span><span className="badge">{q.sub}</span><span className={'badge ' + (q.d === 1 ? 'b-ok' : q.d === 2 ? 'b-warn' : 'b-bad')}>{['', 'Easy', 'Moderate', 'Hard'][q.d]}</span>{q.src === 'rrb' && <span className="badge" title="Written in the style and pattern of recent bank-exam papers. It is not an actual past-year question.">Previous-year style</span>}{q.src === 'ai' && <span className="badge b-ai">AI-generated — verify{q.aiv ? ' · double-checked' : ''}</span>}{ans == null ? <span className="badge">Skipped</span> : ans === q.ans ? <span className="badge b-ok"><CheckCircle2 size={12} />Correct</span> : <span className="badge b-bad"><XCircle size={12} />Wrong</span>}</div><span className="tiny muted mono">{clock(t)}</span></div>
          {(() => { const t = trLang ? trOf(trLang, q) : null; return <>{showP || !pk ? <QBody q={t ? { ...q, q: t.q } : q} compact /> : <><div className="tiny muted mb8">(Uses the same passage/table as above)</div><div className="qtext" lang={t ? trLang ?? undefined : undefined}>{t ? t.q : q.q}</div></>}{trLang && teAvailable && langLoaded(trLang) && !t && <div className="tiny te-fallback mb8" role="note" lang={trLang}>{FALLBACK_NOTE[trLang]}</div>}</>; })()}
          <div className="opts" style={{ marginTop: 12 }}>{q.opts.map((o, k) => <div key={k} className={'opt' + (k === q.ans ? ' right' : k === ans ? ' wrong' : '')} style={{ cursor: 'default', padding: '9px 12px' }}><span className="k">{'ABCDE'[k]}</span>{trLang ? (trOf(trLang, q)?.opts[k] ?? o) : o}{k === ans && <span className="badge" style={{ marginLeft: 'auto' }}>Your answer</span>}</div>)}</div>
          <Solution q={q} user={ans} />
          {ans != null && ans !== q.ans && q.trap && <div className="row small muted mt8"><AlertTriangle size={14} />Check whether you fell for the trap above.</div>}
        </div>); })}
        {!list.length && <div className="card"><Empty icon={<FilterIcon size={18} />} title="Nothing here" text="No questions match this filter." /></div>}
      </div>
    </div>
  );
}

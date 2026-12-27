import { LockBadge, locked } from '../ui/Gate';
import { freeMockUsed } from '../guestMock';
import { useMemo, useState } from 'react';
import { loadSavedTypes, seenCount } from '../seen';
import { Flame, Target, Trophy, Zap, ArrowRight, Play, BookOpenCheck, Sparkles, Mic, Keyboard, FileText, Clock, TrendingUp, ChevronRight, Lightbulb, RotateCcw, Layers } from 'lucide-react';
import { useApp } from '../ctx';
import { loadSummaries, streak, topicProgress, todayKey, loadSkills } from '../store';
import { EXAMS, CATEGORIES, totalQs } from '../exams';
import { SUBJECTS, subjectName } from '../bank';
import { VOCAB } from '../bank/facts';
import { hashStr } from '../core';
import { Ring, Tile, Bar, Empty, Mastery, accBadge, Spinner } from '../ui/kit';
import { useLaunch, specFromExam, quickSpec } from '../launch';
import { fmtTime } from '../analysis';
import QuickPractice from '../ui/QuickPractice';
import Coach from '../ui/Coach';
import WrongNotebook from '../ui/WrongNotebook';
import QuickQuizzes from '../ui/QuickQuizzes';
import SavedBookmarks from '../ui/SavedBookmarks';
import StreakPill from '../ui/StreakPill';
import QuestionOfTheDay from '../ui/QuestionOfTheDay';
import ExamCountdown from '../ui/ExamCountdown';
import ContinueCard from '../ui/ContinueCard';
import ShortcutFinder from '../ui/ShortcutFinder';
import { sprintById, sprintSpec } from '../quickquiz';
import StatePicker from '../ui/StatePicker';
import { ALL_INDIA, sortForState, examScope, stateName, useStateChoice } from '../states';
import DailyPractice from '../ui/DailyPractice';

export default function Dashboard() {
  const { user, nav, tick, startPaper } = useApp(); const { launch, busy } = useLaunch();
  const [localTick, setLocalTick] = useState(0);
  const sums = useMemo(() => loadSummaries(user.id).slice().reverse(), [user.id, tick]);
  const st = useMemo(() => streak(user.id), [user.id, tick]);
  const prog = useMemo(() => topicProgress(user.id), [user.id, tick]);
  const skills = useMemo(() => loadSkills(user.id), [user.id, tick]);
  const today = sums.filter((s) => s.dateKey === todayKey()).length; const goal = user.dailyGoal || 10;
  const totalQ = sums.reduce((a, s) => a + s.attempted, 0); const acc = sums.length ? sums.reduce((a, s) => a + s.correct, 0) / Math.max(1, totalQ) * 100 : 0;
  const mastered = prog.filter((p) => p.conquered).length;
  const weak = prog.filter((p) => p.attempted >= 3 && !p.conquered).sort((a, b) => a.accuracy - b.accuracy).slice(0, 5);
  const goalCat = user.goal && CATEGORIES.some((c) => c.id === user.goal) ? user.goal : 'Banking';
  const [stateSel] = useStateChoice(); const byState = !!stateSel && stateSel !== ALL_INDIA;
  // With a state chosen: that state's exams first, then national exams; otherwise the goal category as before.
  const recs = byState ? sortForState(EXAMS.filter((e) => examScope(e, stateSel) !== 'other'), stateSel).slice(0, 6) : EXAMS.filter((e) => e.cat === goalCat).slice(0, 4);
  const w = VOCAB[hashStr(todayKey()) % VOCAB.length];
  const hr = new Date().getHours(); const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const inprog = (() => { try { return JSON.parse(localStorage.getItem(`lp.u.${user.id}.inprogress`) || 'null'); } catch { return null; } })();
  return (
    <div className="stack">
      {busy && <div className="modal-bg"><div className="modal" style={{ maxWidth: 340, textAlign: 'center' }}><Spinner label="Building your test…" /></div></div>}
      <div className="hero">
        <div className="row between wrap" style={{ gap: 24, alignItems: 'center' }}>
          <div className="flex1" style={{ minWidth: 260 }}>
            <div className="small muted" style={{ fontWeight: 500 }}>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
            <h1 className="mt8">{greet}, {user.name.split(' ')[0]}</h1>
            <p className="muted mt8" style={{ maxWidth: 520 }}>{today >= goal ? 'Daily goal reached. Keep going!' : `${today} of ${goal} tests today`}</p>
            <div className="mt12"><StreakPill uid={user.id} tick={tick} /></div>
            <div className="row wrap mt16">
              <button className="btn btn-white" onClick={() => launch(quickSpec('Quick 10 · Mixed aptitude', [{ subject: 'quant' }, { subject: 'reasoning' }, { subject: 'english' }], 10, 'Moderate', 10))}><Zap size={16} />Quick 10-Q test<LockBadge text="" className="btn-lock" /></button>
              <a className="btn" href="#/build"><Play size={16} />Custom test<LockBadge text="" className="btn-lock" /></a>
              <a className="btn" href="#/ai"><Sparkles size={16} />AI quiz<LockBadge text="" className="btn-lock" /></a>
            </div>
          </div>
          <div className="row hero-stats" style={{ gap: 18 }}>
            <div className="glass hero-ring" style={{ textAlign: 'center', minWidth: 120 }}><Ring value={(today / goal) * 100} size={104} stroke={10} label={<span style={{ fontSize: 22 }}>{today}/{goal}</span>} sub="today" /></div>
            <div className="col hero-mini">
              <div className="glass row"><Flame size={22} /><div><div className="bold" style={{ fontSize: 20 }}>{st.current} day{st.current === 1 ? '' : 's'}</div><div className="tiny muted">streak · best {st.best}</div></div></div>
              <div className="glass row"><Trophy size={22} /><div><div className="bold" style={{ fontSize: 20 }}>{mastered}</div><div className="tiny muted">topics conquered</div></div></div>
            </div>
          </div>
        </div>
      </div>

      <DailyPractice tick={tick} />

      {!inprog?.paper && (
        <ContinueCard
          variant="dashboard"
          uid={user.id}
          tick={tick + localTick}
          onOpen={(hash) => nav(hash.replace(/^#\//, ''))}
        />
      )}

      <div className="grid g2 dash-daily-grid">
        <ExamCountdown
          variant="dashboard"
          uid={user.id}
          tick={tick + localTick}
          onSaved={() => setLocalTick((t) => t + 1)}
          onStartExam={(examId, examName) => nav(examId ? 'exam/' + examId : 'exams?q=' + encodeURIComponent(examName))}
        />
        <QuestionOfTheDay
          variant="dashboard"
          onSolved={() => setLocalTick((t) => t + 1)}
          onOpenSprint={(sid) => {
            const sp = sprintById(sid);
            if (sp) launch(sprintSpec(sp));
          }}
        />
      </div>

      <ShortcutFinder
        variant="dashboard"
        onAskAI={(query) => nav('doubt' + (query ? '?q=' + encodeURIComponent(query) : ''))}
      />

      <QuickQuizzes />
      <div className="grid g2 nb-grid"><WrongNotebook tick={tick} /><SavedBookmarks tick={tick} /></div>
      <QuickPractice tick={tick} />
      <Coach uid={user.id} goal={user.goal} tick={tick} />
      {inprog?.paper && <div className="card row between wrap" style={{ borderColor: 'color-mix(in srgb, var(--primary) 40%, transparent)' }}><div className="row"><Tile icon="Library" color="#6366f1" /><div><div className="bold">Unfinished test: {inprog.paper.title}</div><div className="small muted">{inprog.answers.filter((a: number | null) => a != null).length} of {inprog.paper.questions.length} answered · saved {new Date(inprog.savedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</div></div></div><div className="row"><button className="btn btn-ghost btn-sm" onClick={() => { localStorage.removeItem(`lp.u.${user.id}.inprogress`); nav('home?x=' + Date.now()); }}>Discard</button><button className="btn btn-primary btn-sm" onClick={() => startPaper(inprog.paper)}><RotateCcw size={14} />Resume</button></div></div>}

      <div className="grid g4">
        {[[<Target key="t" />, '#6366f1', sums.length, 'Tests taken'], [<TrendingUp key="u" />, '#10b981', sums.length ? acc.toFixed(1) + '%' : '—', 'Avg accuracy'], [<BookOpenCheck key="b" />, '#f59e0b', totalQ, 'Questions solved'], [<Clock key="c" />, '#0ea5e9', fmtTime(sums.reduce((a, s) => a + s.timeSec, 0)), 'Time practised']].map(([ic, c, v, l]) => (
          <div key={l as string} className="card kpi"><div className="icon-tile" style={{ background: `color-mix(in srgb, ${c} 14%, transparent)`, color: c as string }}>{ic}</div><div><div className="v">{v}</div><div className="l">{l}</div></div></div>
        ))}
      </div>

      <div className="grid g3">
        <div className="card span2">
          <div className="card-head"><h3>{byState ? 'Recommended for ' + stateName(stateSel) : 'Recommended for ' + goalCat}</h3><a className="small bold row" style={{ gap: 4 }} href={byState ? '#/exams' : '#/exams?cat=' + encodeURIComponent(goalCat)}>All exams <ChevronRight size={15} /></a></div>
          <div style={{ marginBottom: 12 }}><StatePicker /></div>
          <div className="grid g2">
            {recs.map((e) => { const cat = CATEGORIES.find((c) => c.id === e.cat)!; return (
              <div key={e.id} className="card hover" style={{ padding: 16, boxShadow: 'none' }} onClick={() => nav('exam/' + e.id)}>
                <div className="row"><Tile icon={cat.icon} color={cat.color} size={38} /><div className="flex1"><div className="bold small" style={{ lineHeight: 1.3 }}>{e.short}</div><div className="tiny muted">{totalQs(e)} Qs · {e.minutes} min</div></div></div>
                <div className="row mt12"><button className="btn btn-soft btn-sm flex1" onClick={(ev) => { ev.stopPropagation(); launch(specFromExam(e, 'Moderate', { scale: 0.25 })); }}>Mini mock<LockBadge text="" className="btn-lock" /></button><button className="btn btn-sm flex1" onClick={(ev) => { ev.stopPropagation(); launch(specFromExam(e, 'Moderate')); }}>Full mock{locked() && !freeMockUsed() ? <span className="badge b-ok free-badge">Free</span> : <LockBadge text="" className="btn-lock" />}</button></div>
              </div>); })}
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3><Lightbulb size={18} color="#f59e0b" />Word of the day</h3></div>
          <div style={{ fontFamily: 'var(--display)', fontSize: 28, fontWeight: 800 }} className="grad-text">{w[0]}</div>
          <div className="mt8 small"><span className="badge b-ok">Synonym</span> {w[1]}</div>
          <div className="mt8 small"><span className="badge b-bad">Antonym</span> {w[2]}</div>
          <div className="divider" />
          <a className="btn btn-soft btn-sm" href="#/topic/english/Vocabulary"><Layers size={14} />Vocabulary practice</a>
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <div className="card-head"><h3>Focus topics</h3><a className="small bold" href="#/analytics?tab=topics">Mastery map</a></div>
          {weak.length ? <div className="col" style={{ gap: 12 }}>{weak.map((t) => (
            <div key={t.key} className="row"><div className="flex1"><div className="row between"><span className="bold small">{t.topic}</span><span className={'badge ' + accBadge(t.accuracy)}>{t.accuracy.toFixed(0)}%</span></div><div className="tiny muted">{subjectName(t.subject)} · {t.attempted} attempted</div><div className="mt8"><Bar value={t.accuracy} h={6} /></div></div><a className="btn btn-sm btn-soft" href={`#/topic/${t.subject}/${encodeURIComponent(t.topic)}?tab=practice`}>Fix</a></div>
          ))}</div> : <Empty icon={<Target size={20} />} title="No weak topics yet" text="Take a few tests — your weakest topics will appear here with one-click practice." />}
        </div>
        <div className="card">
          <div className="card-head"><h3>Recent attempts</h3><a className="small bold" href="#/analytics?tab=history">History</a></div>
          {sums.length ? <div className="col" style={{ gap: 4 }}>{sums.slice(0, 6).map((s) => (
            <a key={s.id} href={'#/report/' + s.id} className="row" style={{ padding: '9px 8px', borderRadius: 10, color: 'inherit' }}>
              <div className="flex1"><div className="bold small" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.title}</div><div className="tiny muted">{new Date(s.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · {s.level} · {s.kind}</div></div>
              <span className="mono bold small">{s.score}/{s.max}</span><span className={'badge ' + accBadge(s.accuracy)}>{s.accuracy}%</span><ChevronRight size={16} className="muted" />
            </a>))}</div> : <Empty icon={<Play size={20} />} title="No tests yet" text="Your attempts and reports will appear here." action={<a className="btn btn-primary btn-sm" href="#/exams">Browse exams <ArrowRight size={14} /></a>} />}
        </div>
      </div>

      <div className="card">
        <div className="card-head"><h3>Learn by subject</h3><a className="small bold" href="#/learn">All subjects</a></div>
        <div className="grid gauto-s">{SUBJECTS.slice(0, 12).map((s) => { const p = prog.filter((x) => x.subject === s.id); const lv = p.length ? Math.round(p.reduce((a, x) => a + x.level, 0) / p.length) : 0; return (
          <a key={s.id} href={'#/learn/' + s.id} className="card hover row" style={{ padding: 14, boxShadow: 'none', color: 'inherit' }}><Tile icon={s.icon} color={s.color} size={38} /><div className="flex1"><div className="bold small" style={{ lineHeight: 1.25 }}>{s.name}</div><div className="mt8"><Mastery level={lv} /></div></div></a>); })}</div>
      </div>

      <div className="grid g3">
        {[['tutor', <Mic key="m" />, '#ef4444', 'AI English Tutor', `${(skills.speaking || []).length} speaking sessions`], ['skills/typing', <Keyboard key="k" />, '#14b8a6', 'Typing test', (skills.typing || []).length ? `Best ${Math.max(...(skills.typing || []).map((x) => x.score))} WPM` : 'Not tried yet'], ['resume', <FileText key="f" />, '#3b82f6', 'Resume ATS check', 'Match your resume to a JD']].map(([to, ic, c, t, d]) => (
          <a key={to as string} href={'#/' + to} className="card hover row" style={{ color: 'inherit' }}><div className="icon-tile" style={{ background: `color-mix(in srgb, ${c} 14%, transparent)`, color: c as string }}>{ic}</div><div className="flex1"><div className="bold">{t}</div><div className="small muted">{d}</div></div><ChevronRight size={18} className="muted" /></a>
        ))}
      </div>
      <div className="card row between wrap" data-dash-types style={{ gap: 10 }}><div className="row"><Tile icon="Layers" color="#8b5cf6" /><div><div className="bold">Saved question types · {loadSavedTypes(user.id).length}</div><div className="small muted">{seenCount(user.id).toLocaleString('en-IN')} unique questions seen so far · every new mock skips questions you have already seen.</div></div></div><a className="btn btn-sm" href="#/revision">Open saved types<ArrowRight size={14} /></a></div>
    </div>
  );
}

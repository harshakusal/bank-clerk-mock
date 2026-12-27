import { useMemo, useState } from 'react';
import { Lock, Play, Zap, SlidersHorizontal, Clock, ListChecks, Info, BookOpenCheck, ArrowLeft, TrendingUp, FileText, ExternalLink, History, Route, ArrowRight, Languages as LanguagesIcon } from 'lucide-react';
import { examById, CATEGORIES, totalQs, totalMarks, PATTERN_NOTE } from '../exams';
import { subjectName } from '../bank';
import { LEVELS, LEVEL_NOTE, hashStr, fmtMark, type Level } from '../core';
import { Tile, Note, Spinner, accBadge } from '../ui/kit';
import { useApp } from '../ctx';
import { LockBadge, locked, requireAccount } from '../ui/Gate';
import { freeMockUsed, FREE_MOCK_USED_REASON } from '../guestMock';
import { uiThemeOf, THEMES, themeBadge } from '../uiTheme';
import { useLaunch, specFromExam } from '../launch';
import { loadSummaries } from '../store';
import { ChallengeButton } from '../ui/ChallengeUI';
import { openChallenge } from '../challenge';
import { newSeed } from '../launch';
import { journeyFor, stageOf } from '../journeys';
import { JourneyStepper } from './Journey';
import { pyqLinks, noLinkNote, PYQ_PATTERNS, examForPattern } from '../pyq';
import { useTranslations, mediumPool, mediumPick, MEDIUM_MIN, MEDIUM_MAX, type TrLang } from '../i18nQ';
import { saveQLang } from '../ui/QLang';
import type { SpecSection } from '../paper';

const SERIES_N = 10;
export default function ExamPage({ id }: { id: string }) {
  const e = examById(id); const { user, nav } = useApp(); const { launch, busy } = useLaunch(); const [level, setLevel] = useState<Level>('Exam-level');
  const i18nV = useTranslations(); // Telugu / Hindi files, fetched only on this page to know which medium practice to offer
  const past = useMemo(() => loadSummaries(user.id).filter((s) => s.examId === id).reverse(), [user.id, id]);
  if (!e) return <div className="card empty"><h4>Exam not found</h4><a className="btn btn-primary btn-sm mt16" href="#/exams">Back to catalog</a></div>;
  const cat = CATEGORIES.find((c) => c.id === e.cat)!;
  const subjects = Array.from(new Set(e.sections.flatMap((s) => s.from.map((f) => f.subject))));
  const links = pyqLinks(e); const pats = PYQ_PATTERNS[e.id] || [];
  const jr = journeyFor(id);
  const best = past.length ? Math.max(...past.map((p) => p.score)) : null;
  return (
    <div className="stack">
      {busy && <div className="modal-bg"><div className="modal" style={{ maxWidth: 340 }}><Spinner label="Generating a fresh paper…" /></div></div>}
      <a href="#/exams" className="small bold row" style={{ gap: 4 }}><ArrowLeft size={15} />Exam catalog</a>
      <div className="card" style={{ padding: 24, background: 'var(--grad-soft), var(--surface)' }}>
        <div className="row wrap" style={{ gap: 16, alignItems: 'flex-start' }}>
          <Tile icon={cat.icon} color={cat.color} size={56} />
          <div className="flex1" style={{ minWidth: 240 }}>
            <div className="row wrap"><span className="badge">{e.cat}</span><span className="badge">{e.body}</span><span className={'badge ui-badge ui-' + uiThemeOf(e)}>{themeBadge(e)}</span>{e.approx && <span className="badge b-info">Approximate pattern</span>}</div>
            <h1 className="mt8" style={{ fontSize: 28 }}>{e.name}</h1>
            <p className="muted mt8">{e.desc}</p><p className="tiny muted mt8">Interface: <b>{THEMES[uiThemeOf(e)].label}</b> — {THEMES[uiThemeOf(e)].blurb}</p>
            <div className="row wrap mt12"><span className="badge"><ListChecks size={12} />{totalQs(e)} questions</span><span className="badge"><Clock size={12} />{e.minutes} minutes{e.sectional ? ' · sectional timing' : ''}</span><span className="badge">{totalMarks(e)} marks</span><span className="badge">{e.opts === 5 ? '5' : '4'} options</span></div>
          </div>
          {best != null && <div className="card" style={{ padding: 14, textAlign: 'center' }}><div className="tiny muted bold">YOUR BEST</div><div className="kpi" style={{ justifyContent: 'center' }}><div className="v">{best}</div></div><div className="tiny muted">{past.length} attempt{past.length > 1 ? 's' : ''}</div></div>}
        </div>
      </div>
      {jr && <div className="card"><div className="card-head"><h3><Route size={18} color="#8b5cf6" />Your full journey · {jr.stages.length} stages</h3><a className="btn btn-sm btn-soft" href={`#/journey/${id}?stage=${stageOf(jr, id)}`}>Open journey<ArrowRight size={14} /></a></div>
        <p className="small muted">This mock is stage {stageOf(jr, id) + 1}. Tap any stage for its mocks, writing practice, interview prep or guides.</p>
        <JourneyStepper j={jr} active={stageOf(jr, id)} hrefBase={`#/journey/${id}`} /></div>}
      <div className="grid g3">
        <div className="card span2">
          <div className="card-head"><h3>Pattern</h3></div>
          <div className="table-wrap"><table className="table"><thead><tr><th>Section</th><th>Qs</th><th>Marks</th><th>Negative</th><th>Time</th></tr></thead><tbody>{e.sections.map((s) => <tr key={s.name}><td><div className="bold small">{s.name}</div><div className="tiny muted">{Array.from(new Set(s.from.map((f) => subjectName(f.subject)))).join(', ')}</div></td><td>{s.count}</td><td>{Math.round(s.count * s.pos * 100) / 100}</td><td>{s.neg ? `−${fmtMark(s.neg)}` : '—'}</td><td>{s.time ? `${s.time / 60} min` : '—'}</td></tr>)}</tbody></table></div>
          <Note style={{ marginTop: 14 }}>{e.note || PATTERN_NOTE} {e.opts === 5 && !e.engine ? 'Some topic questions show 4 options.' : ''}</Note>
        </div>
        <div className="card">
          <div className="card-head"><h3>Start</h3></div>
          <div className="small bold mb8">Difficulty</div>
          <div className="seg seg-grid" style={{ width: '100%' }}>{LEVELS.map((l) => <button key={l} className={'flex1' + (level === l ? ' on' : '')} onClick={() => setLevel(l)}>{l}</button>)}</div>
          <p className="tiny muted mt8">{LEVEL_NOTE[level]}</p>
          <div className="col mt16">
            {locked() && (freeMockUsed()
              ? <div className="guest-hint" role="button" tabIndex={0} onClick={() => requireAccount(FREE_MOCK_USED_REASON)}><Lock size={14} /><span>You have used your one free mock — <b>sign up free</b> to keep practising all real-interface mocks.</span></div>
              : <div className="guest-hint free-hint" data-free-mock-hint><span><b>Your first full mock is free</b> — no sign-up needed. Mini mocks, practice and more mocks need a free account.</span></div>)}
            <button className="btn btn-primary btn-lg" onClick={() => launch(specFromExam(e, level))}><Play size={17} />Full mock · {totalQs(e)} Qs{locked() && !freeMockUsed() ? <span className="badge b-ok free-badge">Free · no sign-up</span> : <LockBadge text="" className="btn-lock" />}</button>
            <button className="btn" onClick={() => launch(specFromExam(e, level, { scale: 0.25 }))}><Zap size={16} />Mini mock · ~{Math.max(1, Math.round(totalQs(e) / 4))} Qs<LockBadge text="" className="btn-lock" /></button>
            <button className="btn" onClick={() => launch({ ...specFromExam(e, level, { scale: 0.2, practice: true }), title: e.short + ' · Practice', kind: 'practice' })}><BookOpenCheck size={16} />Practice mode (instant answers)<LockBadge text="" className="btn-lock" /></button>
            {(['te', 'hi'] as TrLang[]).map((l) => { void i18nV; const pool = mediumPool(e, l); if (pool.length < MEDIUM_MIN) return null; const n = Math.min(MEDIUM_MAX, pool.length); return (
              <button key={l} className="btn" data-medium={l} lang={l} onClick={() => { const qs = mediumPick(e, l); if (qs.length < MEDIUM_MIN) return; saveQLang(l); const base = specFromExam(e, level, { practice: true }); const sec: SpecSection = { name: (l === 'te' ? 'Telugu' : 'Hindi') + ' medium practice', count: qs.length, from: [], pos: 1, neg: 0, extra: qs }; void launch({ ...base, title: e.short + ' · ' + (l === 'te' ? 'Telugu' : 'Hindi') + ' medium practice', kind: 'practice', key: 'medium:' + l + ':' + e.id, practice: true, sectional: false, engine: false, minutes: Math.max(10, qs.length), sections: [sec] }); }}><LanguagesIcon />{l === 'te' ? 'Telugu medium' : 'Hindi medium'} · {n} Qs<LockBadge text="" className="btn-lock" /></button>); })}
            <button className="btn btn-soft" onClick={() => nav('build?exam=' + e.id)}><SlidersHorizontal size={16} />Customise this exam<LockBadge text="" className="btn-lock" /></button>
            <ChallengeButton make={() => openChallenge(e.name + ' (mini)', { ...specFromExam(e, level, { scale: 0.25 }), seed: newSeed() })} label="Challenge a friend (mini mock)" />
          </div>
        </div>
      </div>
      <div className="start-spacer" aria-hidden="true" />
      <div className="start-bar"><button className="btn btn-primary" disabled={busy} onClick={() => launch(specFromExam(e, level))}><Play size={16} />Start full test{locked() && !freeMockUsed() ? <span className="badge b-ok free-badge">Free</span> : <LockBadge text="" className="btn-lock" />}</button><button className="btn" disabled={busy} onClick={() => launch(specFromExam(e, level, { scale: 0.25 }))}><Zap size={15} />Short test<LockBadge text="" className="btn-lock" /></button></div>
      <div className="card" id="series">
        <div className="card-head"><h3><ListChecks size={18} />Test series · {SERIES_N} fixed mocks</h3><span className="small muted">Exam-level · same paper every time you open it</span></div>
        <div className="series-grid">{Array.from({ length: SERIES_N }, (_, i) => { const n = i + 1; const key = `exam:${id}:m${n}`; const tries = past.filter((p) => p.key === key); const top = tries.length ? tries.reduce((a, b) => (b.score > a.score ? b : a)) : null;
          return <button key={n} className={'series-item' + (top ? ' done' : '')} disabled={busy} onClick={() => launch({ ...specFromExam(e, 'Exam-level'), title: `${e.name} · Mock ${n}`, key, seed: (hashStr(id + '#' + n) >>> 0), seriesKey: key })}>
            {locked() && freeMockUsed() && <Lock size={12} className="series-lock" aria-label="Locked" />}<span className="series-n">Mock {n}</span><span className="series-s">{top ? `Best ${top.score}/${top.max} · ${tries.length}×` : 'Not attempted'}</span></button>; })}</div>
        <p className="tiny muted mt12">Mocks are generated from our own question bank in the exam's pattern, so you can compare your own attempts over time. They are not official papers.</p>
      </div>
      <div className="grid g2">
        <div className="card"><div className="card-head"><h3>Learn the syllabus</h3></div><div className="row wrap">{subjects.map((s) => <a key={s} className="chip" href={'#/learn/' + s}>{subjectName(s)}</a>)}</div></div>
        <div className="card"><div className="card-head"><h3><TrendingUp size={18} />Your attempts</h3></div>{past.length ? <div className="col" style={{ gap: 4 }}>{past.slice(0, 5).map((p) => <a key={p.id} href={'#/report/' + p.id} className="row between small" style={{ color: 'inherit', padding: '6px 0' }}><span>{new Date(p.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} · {p.level}</span><span className="row"><b className="mono">{p.score}/{p.max}</b><span className={'badge ' + accBadge(p.accuracy)}>{p.accuracy}%</span></span></a>)}</div> : <p className="small muted">No attempts yet — your scores and trend will show here.</p>}</div>
      </div>
      <div className="card" id="pyq">
        <div className="card-head"><h3><History size={18} />Previous year papers</h3><a className="btn btn-sm btn-soft" href="#/pyq" data-pyq-hub-link>PYQ &amp; year comparison hub</a></div>
        {links.length ? <div className="col" style={{ gap: 8 }}>{links.map((l) => <a key={l.url} className="btn btn-outline" style={{ justifyContent: 'flex-start' }} href={l.url} target="_blank" rel="noopener"><FileText size={16} /><span className="flex1" style={{ textAlign: 'left' }}>{l.label}</span><ExternalLink size={14} /></a>)}<p className="tiny muted m0">Official sources. Papers and keys open on the conducting body’s site.</p></div> : <p className="small muted m0">{noLinkNote(e)}</p>}
        {pats.length > 0 && <><div className="small bold mt16 mb8">Pattern mocks</div><div className="col" style={{ gap: 8 }}>{pats.map((p) => { const pe = examForPattern(e, p); return <button key={p.year} className="btn" style={{ justifyContent: 'space-between' }} onClick={() => launch({ ...specFromExam(pe, level, { pattern: `Based on the ${p.year} pattern (sections, timing and marking). Questions are our own, not the actual paper.` }), key: 'pyq:' + e.id + ':' + p.year })}><span className="row" style={{ gap: 8 }}><Play size={15} />Based on the {p.year} pattern</span><LockBadge text="" className="btn-lock" /><span className="tiny muted">{totalQs(pe)} Qs · {p.minutes} min</span></button>; })}</div><p className="tiny muted mt8 m0">Same sections, timing and marking as that year. Fresh questions from our bank — not the actual paper.</p></>}
      </div>
    </div>
  );
}

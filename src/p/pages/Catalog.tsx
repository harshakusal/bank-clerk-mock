import { useEffect, useMemo, useState } from 'react';
import { Search, Star, Clock, ListChecks, ChevronRight, Info, Sparkles } from 'lucide-react';
import { EXAMS, CATEGORIES, totalQs, totalMarks } from '../exams';
import { Tile } from '../ui/kit';
import { useApp } from '../ctx';
import { uiThemeOf, themeBadge } from '../uiTheme';
import StatePicker from '../ui/StatePicker';
import { ALL_INDIA, examScope, sortForState, stateExamsFor, stateName, useStateChoice } from '../states';

const BRANCHES: [string, string][] = [['ce', 'Civil'], ['me', 'Mechanical'], ['ee', 'Electrical'], ['ec', 'Electronics'], ['cs', 'Computer Sci'], ['in', 'Instrumentation'], ['ch', 'Chemical'], ['pi', 'Production'], ['ae', 'Aerospace'], ['mt', 'Metallurgy'], ['bt', 'Biotech'], ['xe', 'Engg Sciences'], ['da', 'Data Sci & AI']];
const BRANCH_WORDS: Record<string, string> = Object.fromEntries(BRANCHES.map(([id, l]) => [id, l.toLowerCase() + (id === 'ee' ? ' eee' : id === 'ec' ? ' ece e&t' : id === 'me' ? ' mech' : id === 'cs' ? ' cse it' : '')]));
const ENGINEERING_CATS = new Set(['Engineering Entrance', 'GATE & Engineering', 'B.Tech & Placements', 'Engineering Jobs', 'Diploma & Polytechnic']);
const STATE_SECTION_LIMIT = 8;
const fmtNeg = (n: number) => (Math.abs(n - 1 / 3) < 1e-6 ? '1/3' : Math.abs(n - 2 / 3) < 1e-6 ? '2/3' : String(Math.round(n * 100) / 100));

export default function Catalog({ cat, query }: { cat: string; query: string }) {
  const { nav } = useApp(); const [q, setQ] = useState(query); const [c, setC] = useState(cat); const [br, setBr] = useState(''); const [st] = useStateChoice(); const [showAllState, setShowAllState] = useState(false); useEffect(() => { setShowAllState(false); }, [st]); const byState = !!st && st !== ALL_INDIA;
  const pickCat = (next: string) => { setC(next); if (!ENGINEERING_CATS.has(next)) setBr(''); };
  const showBranch = ENGINEERING_CATS.has(c);
  const branch = showBranch ? br : '';
  const list = useMemo(() => { const t = q.trim().toLowerCase().split(/\s+/).filter(Boolean); return EXAMS.filter((e) => (!c || e.cat === c) && (!branch || (e.tags || []).includes(branch)) && t.every((w) => `${e.name} ${e.short} ${e.body} ${e.cat} ${e.desc} ${(e.tags || []).map((x) => x + ' ' + (BRANCH_WORDS[x] || '')).join(' ')}`.toLowerCase().includes(w))); }, [q, c, branch]);
  const grouped = useMemo(() => CATEGORIES.map((k) => ({ k, items: sortForState(list.filter((e) => e.cat === k.id), st) })).filter((g) => g.items.length), [list, st]);
  const forState = useMemo(() => (byState && !c && !branch && !q.trim() ? stateExamsFor(st) : []), [byState, st, c, branch, q]);
  const aiCard = (
    <a className="card hover mt12 ai-build-cta" href="#/create">
        <span className="ai-dot"><Sparkles size={18} /></span>
        <div style={{ flex: 1, minWidth: 0 }}><b>Can't find your exam? Build it with AI</b><div className="small muted">{q.trim() ? <>Make a mock for “{q.trim()}” — </> : null}type the exam name, sections and syllabus; AI questions are tagged “AI-generated — verify”.</div></div>
        <ChevronRight size={18} />
      </a>
  );
  return (
    <div>
      <div className="page-head"><div><h1>Exam catalog</h1><p>{EXAMS.length} exam papers · {CATEGORIES.length} categories</p></div><a className="btn btn-primary" href="#/create">Create your own exam</a></div>
      <div style={{ marginBottom: 12 }}><StatePicker /></div>
      <div className="card" style={{ padding: 14 }}>
        <div style={{ position: 'relative' }}><Search size={18} style={{ position: 'absolute', left: 14, top: 13, color: 'var(--muted)' }} /><input className="input" style={{ padding: '12px 14px 12px 42px' }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exams" aria-label="Search exams: CGL, NEET, TSPSC, CTET, GATE CS, Class 10" /></div>
        <div className="row wrap mt12 chip-scroll" style={{ gap: 8 }}>
          <span className={'chip' + (!c ? ' on' : '')} onClick={() => pickCat('')}>All · {EXAMS.length}</span>
          {CATEGORIES.map((k) => <span key={k.id} className={'chip' + (c === k.id ? ' on' : '')} onClick={() => pickCat(c === k.id ? '' : k.id)}>{k.id} · {EXAMS.filter((e) => e.cat === k.id).length}</span>)}
        </div>
        {showBranch && <div className="row wrap mt8 chip-scroll branch-chips" style={{ gap: 6 }} aria-label="Filter by engineering branch">
          <span className="tiny muted" style={{ alignSelf: 'center', whiteSpace: 'nowrap', flex: 'none' }}>Branch:</span>
          {BRANCHES.map(([id, label]) => { const n = EXAMS.filter((e) => (e.tags || []).includes(id)).length; return <span key={id} className={'chip chip-sm' + (br === id ? ' on' : '')} onClick={() => setBr(br === id ? '' : id)}>{label} · {n}</span>; })}
        </div>}
      </div>
      {!forState.length && aiCard}
      {!list.length && <div className="card mt16 empty"><h4>No exams match “{q}”</h4><div className="row wrap mt16" style={{ gap: 8, justifyContent: 'center' }}><a className="btn btn-primary btn-sm" href="#/create">Build it with AI</a><a className="btn btn-ghost btn-sm" href="#/build">Build a custom test</a></div></div>}
      {forState.length > 0 && (
        <section className="mt24" data-state-section>
          <div className="row wrap mb8" style={{ gap: 8 }}><h2 style={{ fontSize: 19 }}>For {stateName(st)}</h2><span className="badge">{forState.length}</span><span className="state-sec-note">{stateName(st)} exams and state-level mocks, shown first</span></div>
          <div className="grid gauto mt12">{(showAllState ? forState : forState.slice(0, STATE_SECTION_LIMIT)).map((e) => <ExamCard key={e.id} e={e} onOpen={() => nav('exam/' + e.id)} scope={examScope(e, st) === 'generic' ? 'State-level mock' : stateName(st)} />)}</div>
          {forState.length > STATE_SECTION_LIMIT && <div className="row mt12" style={{ justifyContent: 'center' }}><button type="button" className="btn btn-ghost btn-sm" aria-expanded={showAllState} onClick={() => setShowAllState((v) => !v)}>{showAllState ? 'Show fewer' : `Show all ${forState.length}`}</button></div>}
        </section>
      )}
      {forState.length > 0 && aiCard}
      {byState && !c && !branch && !q.trim() && <div className="row wrap mt24" style={{ gap: 8 }}><h2 style={{ fontSize: 19 }}>All exams by category</h2><span className="state-sec-note">National exams come before other states&apos; exams in each category</span></div>}
      {grouped.map(({ k, items }) => (
        <section key={k.id} className="mt24">
          <div className="row mb8"><Tile icon={k.icon} color={k.color} size={34} /><h2 style={{ fontSize: 19 }}>{k.id}</h2><span className="badge">{items.length}</span></div>
          <div className="grid gauto mt12">
            {items.map((e) => <ExamCard key={e.id} e={e} onOpen={() => nav('exam/' + e.id)} scope={byState && examScope(e, st) === 'other' ? 'Other state' : undefined} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

function ExamCard({ e, onOpen, scope }: { e: (typeof EXAMS)[number]; onOpen: () => void; scope?: string }) {
  return (
    <div className="card hover exam-card" onClick={onOpen}>
      <div className="row between"><span className="row wrap" style={{ gap: 6 }}><span className="badge b-pri">{e.body}</span><span className={'badge ui-badge ui-' + uiThemeOf(e)} title="The real exam interface this mock uses">{themeBadge(e)}</span>{scope && <span className="badge b-info scope-badge">{scope}</span>}</span>{e.popular && <span className="badge b-warn"><Star size={11} />Popular</span>}</div>
      <h4>{e.name}</h4>
      <div className="small muted">{e.desc}</div>
      <div className="meta"><span className="badge"><ListChecks size={12} />{totalQs(e)} Qs</span><span className="badge"><Clock size={12} />{e.minutes} min</span><span className="badge">{totalMarks(e)} marks</span>{e.sections[0].neg > 0 ? <span className="badge">−{fmtNeg(e.sections[0].neg)} neg</span> : <span className="badge b-ok">No negative</span>}{e.approx && <span className="badge b-info" title={e.note}><Info size={11} />Approx. mock</span>}</div>
      <div className="row between mt8" style={{ marginTop: 'auto' }}><span className="tiny muted">{e.sections.length} section{e.sections.length > 1 ? 's' : ''}</span><span className="small bold row" style={{ color: 'var(--primary-text)', gap: 2 }}>Open <ChevronRight size={15} /></span></div>
    </div>
  );
}

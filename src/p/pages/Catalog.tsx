import { useMemo, useState } from 'react';
import { Search, Star, Clock, ListChecks, ChevronRight, Info, Sparkles } from 'lucide-react';
import { EXAMS, CATEGORIES, totalQs, totalMarks } from '../exams';
import { Tile } from '../ui/kit';
import { useApp } from '../ctx';
import { uiThemeOf, themeBadge } from '../uiTheme';

const BRANCHES: [string, string][] = [['ce', 'Civil'], ['me', 'Mechanical'], ['ee', 'Electrical'], ['ec', 'Electronics'], ['cs', 'Computer Sci'], ['in', 'Instrumentation'], ['ch', 'Chemical'], ['pi', 'Production'], ['ae', 'Aerospace'], ['mt', 'Metallurgy'], ['bt', 'Biotech'], ['xe', 'Engg Sciences'], ['da', 'Data Sci & AI']];
const BRANCH_WORDS: Record<string, string> = Object.fromEntries(BRANCHES.map(([id, l]) => [id, l.toLowerCase() + (id === 'ee' ? ' eee' : id === 'ec' ? ' ece e&t' : id === 'me' ? ' mech' : id === 'cs' ? ' cse it' : '')]));
const fmtNeg = (n: number) => (Math.abs(n - 1 / 3) < 1e-6 ? '1/3' : Math.abs(n - 2 / 3) < 1e-6 ? '2/3' : String(Math.round(n * 100) / 100));

export default function Catalog({ cat, query }: { cat: string; query: string }) {
  const { nav } = useApp(); const [q, setQ] = useState(query); const [c, setC] = useState(cat); const [br, setBr] = useState('');
  const list = useMemo(() => { const t = q.trim().toLowerCase().split(/\s+/).filter(Boolean); return EXAMS.filter((e) => (!c || e.cat === c) && (!br || (e.tags || []).includes(br)) && t.every((w) => `${e.name} ${e.short} ${e.body} ${e.cat} ${e.desc} ${(e.tags || []).map((x) => x + ' ' + (BRANCH_WORDS[x] || '')).join(' ')}`.toLowerCase().includes(w))); }, [q, c, br]);
  const approxN = EXAMS.filter((e) => e.approx).length;
  const grouped = useMemo(() => CATEGORIES.map((k) => ({ k, items: list.filter((e) => e.cat === k.id) })).filter((g) => g.items.length), [list]);
  return (
    <div>
      <div className="page-head"><div><h1>Exam catalog</h1><p>{EXAMS.length} exam papers · {CATEGORIES.length} categories · {approxN} marked “Approx.” where the official pattern varies or our bank is still small</p></div><a className="btn btn-primary" href="#/create">Create your own exam</a></div>
      <div className="card" style={{ padding: 14 }}>
        <div style={{ position: 'relative' }}><Search size={18} style={{ position: 'absolute', left: 14, top: 13, color: 'var(--muted)' }} /><input className="input" style={{ padding: '12px 14px 12px 42px' }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exams" aria-label="Search exams: CGL, NEET, TSPSC, CTET, GATE CS, Class 10" /></div>
        <div className="row wrap mt12 chip-scroll" style={{ gap: 8 }}>
          <span className={'chip' + (!c ? ' on' : '')} onClick={() => setC('')}>All · {EXAMS.length}</span>
          {CATEGORIES.map((k) => <span key={k.id} className={'chip' + (c === k.id ? ' on' : '')} onClick={() => setC(c === k.id ? '' : k.id)}>{k.id} · {EXAMS.filter((e) => e.cat === k.id).length}</span>)}
        </div>
        <div className="row wrap mt8 chip-scroll branch-chips" style={{ gap: 6 }} aria-label="Filter by engineering branch">
          <span className="tiny muted" style={{ alignSelf: 'center', whiteSpace: 'nowrap', flex: 'none' }}>Branch:</span>
          {BRANCHES.map(([id, label]) => { const n = EXAMS.filter((e) => (e.tags || []).includes(id)).length; return <span key={id} className={'chip chip-sm' + (br === id ? ' on' : '')} onClick={() => setBr(br === id ? '' : id)}>{label} · {n}</span>; })}
        </div>
      </div>
      <a className="card hover mt12 ai-build-cta" href="#/create">
        <span className="ai-dot"><Sparkles size={18} /></span>
        <div style={{ flex: 1, minWidth: 0 }}><b>Can't find your exam? Build it with AI</b><div className="small muted">{q.trim() ? <>Make a mock for “{q.trim()}” — </> : null}type the exam name, sections and syllabus; AI questions are tagged “AI-generated — verify”.</div></div>
        <ChevronRight size={18} />
      </a>
      {!list.length && <div className="card mt16 empty"><h4>No exams match “{q}”</h4><div className="row wrap mt16" style={{ gap: 8, justifyContent: 'center' }}><a className="btn btn-primary btn-sm" href="#/create">Build it with AI</a><a className="btn btn-ghost btn-sm" href="#/build">Build a custom test</a></div></div>}
      {grouped.map(({ k, items }) => (
        <section key={k.id} className="mt24">
          <div className="row mb8"><Tile icon={k.icon} color={k.color} size={34} /><h2 style={{ fontSize: 19 }}>{k.id}</h2><span className="badge">{items.length}</span></div>
          <div className="grid gauto mt12">
            {items.map((e) => (
              <div key={e.id} className="card hover exam-card" onClick={() => nav('exam/' + e.id)}>
                <div className="row between"><span className="row" style={{ gap: 6 }}><span className="badge b-pri">{e.body}</span><span className={'badge ui-badge ui-' + uiThemeOf(e)} title="The real exam interface this mock uses">{themeBadge(e)}</span></span>{e.popular && <span className="badge b-warn"><Star size={11} />Popular</span>}</div>
                <h4>{e.name}</h4>
                <div className="small muted">{e.desc}</div>
                <div className="meta"><span className="badge"><ListChecks size={12} />{totalQs(e)} Qs</span><span className="badge"><Clock size={12} />{e.minutes} min</span><span className="badge">{totalMarks(e)} marks</span>{e.sections[0].neg > 0 ? <span className="badge">−{fmtNeg(e.sections[0].neg)} neg</span> : <span className="badge b-ok">No negative</span>}{e.approx && <span className="badge b-info" title={e.note}><Info size={11} />Approx. mock</span>}</div>
                <div className="row between mt8" style={{ marginTop: 'auto' }}><span className="tiny muted">{e.sections.length} section{e.sections.length > 1 ? 's' : ''}</span><span className="small bold row" style={{ color: 'var(--primary-text)', gap: 2 }}>Open <ChevronRight size={15} /></span></div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

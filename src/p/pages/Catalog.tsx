import { useMemo, useState } from 'react';
import { Search, Star, Clock, ListChecks, ChevronRight, Info } from 'lucide-react';
import { EXAMS, CATEGORIES, totalQs, totalMarks } from '../exams';
import { Tile } from '../ui/kit';
import { useApp } from '../ctx';

export default function Catalog({ cat, query }: { cat: string; query: string }) {
  const { nav } = useApp(); const [q, setQ] = useState(query); const [c, setC] = useState(cat);
  const list = useMemo(() => { const t = q.trim().toLowerCase().split(/\s+/).filter(Boolean); return EXAMS.filter((e) => (!c || e.cat === c) && t.every((w) => `${e.name} ${e.short} ${e.body} ${e.cat} ${e.desc} ${(e.tags || []).join(' ')}`.toLowerCase().includes(w))); }, [q, c]);
  const grouped = useMemo(() => CATEGORIES.map((k) => ({ k, items: list.filter((e) => e.cat === k.id) })).filter((g) => g.items.length), [list]);
  return (
    <div>
      <div className="page-head"><div><h1>Exam catalog</h1><p>{EXAMS.length} exam patterns across {CATEGORIES.length} categories. Pick one for a full mock, a mini mock, or customise it any way you like.</p></div></div>
      <div className="card" style={{ padding: 14 }}>
        <div style={{ position: 'relative' }}><Search size={18} style={{ position: 'absolute', left: 14, top: 13, color: 'var(--muted)' }} /><input className="input" style={{ paddingLeft: 42, fontSize: 15.5, padding: '12px 14px 12px 42px' }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exams: CGL, NEET, TSPSC, CTET, GATE CS, Class 10…" autoFocus /></div>
        <div className="row wrap mt12" style={{ gap: 8 }}>
          <span className={'chip' + (!c ? ' on' : '')} onClick={() => setC('')}>All · {EXAMS.length}</span>
          {CATEGORIES.map((k) => <span key={k.id} className={'chip' + (c === k.id ? ' on' : '')} onClick={() => setC(c === k.id ? '' : k.id)}>{k.id} · {EXAMS.filter((e) => e.cat === k.id).length}</span>)}
        </div>
      </div>
      {!list.length && <div className="card mt16 empty"><h4>No exams match “{q}”</h4><p className="small mt8">Try a shorter word, or build your own test from any subject and topic.</p><a className="btn btn-primary btn-sm mt16" href="#/build">Build a custom test</a></div>}
      {grouped.map(({ k, items }) => (
        <section key={k.id} className="mt24">
          <div className="row mb8"><Tile icon={k.icon} color={k.color} size={34} /><h2 style={{ fontSize: 19 }}>{k.id}</h2><span className="badge">{items.length}</span></div>
          <div className="grid gauto mt12">
            {items.map((e) => (
              <div key={e.id} className="card hover exam-card" onClick={() => nav('exam/' + e.id)}>
                <div className="row between"><span className="badge" style={{ background: `color-mix(in srgb, ${k.color} 12%, transparent)`, color: k.color }}>{e.body}</span>{e.popular && <span className="badge b-warn"><Star size={11} />Popular</span>}</div>
                <h4>{e.name}</h4>
                <div className="small muted">{e.desc}</div>
                <div className="meta"><span className="badge"><ListChecks size={12} />{totalQs(e)} Qs</span><span className="badge"><Clock size={12} />{e.minutes} min</span><span className="badge">{totalMarks(e)} marks</span>{e.sections[0].neg > 0 ? <span className="badge b-bad">−{e.sections[0].neg}</span> : <span className="badge b-ok">No negative</span>}{e.approx && <span className="badge b-info" title={e.note}><Info size={11} />Approx.</span>}</div>
                <div className="row between mt8" style={{ marginTop: 'auto' }}><span className="tiny muted">{e.sections.length} section{e.sections.length > 1 ? 's' : ''}</span><span className="small bold row" style={{ color: 'var(--primary-text)', gap: 2 }}>Open <ChevronRight size={15} /></span></div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

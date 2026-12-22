import { useMemo, useState } from 'react';
import { History, ExternalLink, FileText, Play, BarChart3, TrendingUp, Target, Info, Download, Newspaper, ChevronRight } from 'lucide-react';
import { HUB_EXAMS, type HubExam, type TopicTable } from '../pyqhub';
import { examById, totalQs } from '../exams';
import { PYQ_PATTERNS, examForPattern } from '../pyq';
import { useLaunch, specFromExam } from '../launch';
import { LockBadge } from '../ui/Gate';
import { Note, Spinner } from '../ui/kit';

const COLORS = ['#94a3b8', '#818cf8', '#6366f1', '#4f46e5', '#312e81', '#0ea5e9'];
const fmt = (v: number | string | null) => (v == null ? '—' : typeof v === 'number' ? (Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, '')) : v);
const tagCls = (t: string) => (t === 'Official' ? 'b-ok' : 'b-warn');

export default function PYQHub({ exam }: { exam?: string }) {
  const initial = HUB_EXAMS.find((e) => e.key === exam) ? exam! : HUB_EXAMS[0].key;
  const [key, setKey] = useState(initial);
  const h = HUB_EXAMS.find((e) => e.key === key)!;
  const groups = Array.from(new Set(HUB_EXAMS.map((e) => e.group)));
  const pick = (k: string) => { setKey(k); history.replaceState(null, '', '#/pyq?exam=' + k); };
  return (
    <div className="stack pyq-hub">
      <div className="card" style={{ padding: 22, background: 'var(--grad-soft), var(--surface)' }}>
        <div className="row wrap" style={{ gap: 10 }}><History size={26} color="var(--primary)" /><h1 style={{ margin: 0, fontSize: 26 }}>Previous Year Papers &amp; Year-on-Year Comparison</h1></div>
        <p className="muted mt8" style={{ maxWidth: 820 }}>Free official PYQ portals, verified cut-off trends, topic-wise weightage and difficulty shifts for 11 top exams — plus free year-pattern practice mocks. Free to browse.</p>
        <div className="row wrap mt8" style={{ gap: 8 }}><a className="btn btn-sm" href="#/skills/current-affairs"><Newspaper size={14} />Current Affairs digest</a><a className="btn btn-sm" href="#/exams">Exam catalog<ChevronRight size={14} /></a></div>
      </div>

      <div className="card" style={{ padding: 14 }}>
        <div className="small bold mb8">Choose an exam</div>
        {groups.map((g) => <div key={g} className="row wrap chip-scroll mb8" style={{ gap: 6 }}><span className="tiny muted bold" style={{ alignSelf: 'center', minWidth: 92 }}>{g}</span>{HUB_EXAMS.filter((e) => e.group === g).map((e) => <button key={e.key} className={'chip' + (e.key === key ? ' on' : '')} onClick={() => pick(e.key)} data-pyq-exam={e.key}>{e.name}</button>)}</div>)}
      </div>

      <ExamBlock h={h} />
    </div>
  );
}

function ExamBlock({ h }: { h: HubExam }) {
  const e = examById(h.examId);
  const { launch, busy } = useLaunch();
  const pats = PYQ_PATTERNS[h.examId] || [];
  return (
    <div className="stack" data-pyq-block={h.key}>
      {busy && <div className="modal-bg"><div className="modal" style={{ maxWidth: 340 }}><Spinner label="Generating a fresh paper…" /></div></div>}
      <div className="row between wrap"><h2 style={{ margin: 0 }}>{h.name}</h2>{e && <a className="btn btn-sm btn-soft" href={'#/exam/' + e.id}>Open exam page<ChevronRight size={14} /></a>}</div>

      <div className="grid g2">
        <div className="card" data-pyq-links>
          <div className="card-head"><h3><Download size={18} />Free official PYQ sources</h3></div>
          {h.links.length ? <div className="col" style={{ gap: 8 }}>{h.links.map((l) => <a key={l.url + l.label} className="btn btn-outline" style={{ justifyContent: 'flex-start' }} href={l.url} target="_blank" rel="noopener noreferrer" data-pyq-link><FileText size={16} /><span className="flex1" style={{ textAlign: 'left' }}>{l.label}</span><ExternalLink size={14} /></a>)}</div> : null}
          {h.linkNote && <p className="small muted mt8 m0">{h.linkNote}</p>}
          {h.links.length > 0 && <p className="tiny muted mt8 m0">Links open the conducting body’s own site. We link to official papers; we do not host copies.</p>}
        </div>
        <div className="card" data-pyq-mocks>
          <div className="card-head"><h3><Play size={18} />Year-pattern practice mocks</h3></div>
          {e && pats.length ? <div className="col" style={{ gap: 8 }}>{pats.map((p) => { const pe = examForPattern(e, p); return <button key={p.year} className="btn" style={{ justifyContent: 'space-between' }} data-pyq-mock onClick={() => launch({ ...specFromExam(pe, 'Exam-level', { pattern: `Year-pattern mock based on the ${p.year} paper (sections, timing and marking). Questions are our own, not the actual paper.` }), key: 'pyq:' + e.id + ':' + p.year })}><span className="row" style={{ gap: 8 }}><Play size={15} />Year-pattern mock · {p.year}</span><LockBadge text="" className="btn-lock" /><span className="tiny muted">{totalQs(pe)} Qs · {p.minutes} min</span></button>; })}</div> : <p className="small muted m0">Pattern mocks coming soon.</p>}
          <p className="tiny muted mt8 m0">Same sections, timing and marking as that year’s paper, filled with fresh questions from our bank — <b>not</b> the official paper. Runs on the real exam interface.</p>
        </div>
      </div>

      <div className="card" data-pyq-cutoff>
        <div className="card-head"><h3><TrendingUp size={18} />Year-on-year cut-off comparison</h3></div>
        {h.cutoffs.map((c) => <div key={c.title} className="mb8">
          <div className="row wrap mb8" style={{ gap: 8 }}><span className="bold small">{c.title}</span><span className={'badge ' + tagCls(c.tag)} data-pyq-tag>{c.tag === 'Official' ? 'Official' : 'Reported · ' + c.tag}</span></div>
          <div className="table-wrap"><table className="table"><thead><tr><th>Year</th>{c.cols.map((x) => <th key={x}>{x}</th>)}</tr></thead><tbody>{c.rows.map((r) => <tr key={r.year}><td className="bold">{r.year}</td>{r.v.map((v, i) => <td key={i} className="mono">{fmt(v)}</td>)}</tr>)}</tbody></table></div>
          <p className="tiny muted mt8">{c.note} Source: {c.src.url ? <a href={c.src.url} target="_blank" rel="noopener noreferrer">{c.src.label}</a> : c.src.label}</p>
        </div>)}
      </div>

      <div className="card" data-pyq-topics>
        <div className="card-head"><h3><BarChart3 size={18} />Topic-wise weightage comparison</h3>{h.topics.length > 0 && <span className="badge b-warn">Approx. Coaching Analysis</span>}</div>
        {h.topics.length ? h.topics.map((t) => <TopicBars key={t.title} t={t} />) : <Note>{h.topicNote}</Note>}
        {h.topics.length > 0 && h.topicNote && <p className="tiny muted">{h.topicNote}</p>}
      </div>

      <div className="card" data-pyq-diff>
        <div className="card-head"><h3><Target size={18} />Difficulty &amp; good-attempts trend</h3><span className="badge b-warn">Reported</span></div>
        <div className="table-wrap"><table className="table"><thead><tr><th>Year</th><th>Difficulty</th><th>Good attempts</th><th>Note</th></tr></thead><tbody>{h.difficulty.map((d) => <tr key={d.year}><td className="bold">{d.year}</td><td>{d.level}</td><td>{d.good}</td><td className="small muted">{d.note || ''}</td></tr>)}</tbody></table></div>
        <p className="tiny muted mt8">{h.diffNote}</p>
      </div>

      <div className="grid g2" data-pyq-strategy>
        <div className="card"><div className="card-head"><h3><History size={18} />What changed</h3></div><ul className="small" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6 }}>{h.changed.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
        <div className="card" style={{ background: 'var(--grad-soft), var(--surface)' }}><div className="card-head"><h3><Target size={18} color="var(--primary)" />2026 focus strategy</h3></div><ul className="small" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6 }}>{h.strategy.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
      </div>
      <p className="tiny muted row"><Info size={12} />Figures are compiled from official notices and published analyses (checked Dec 2026). Always confirm with the conducting body’s notification.</p>
    </div>
  );
}

function TopicBars({ t }: { t: TopicTable }) {
  const max = useMemo(() => Math.max(1, ...t.rows.flatMap((r) => r.v.map((v) => v || 0))), [t]);
  const n = t.years.length;
  return (
    <div className="mb16" data-pyq-topic-table>
      <div className="bold small mb8">{t.title} <span className="tiny muted">· {t.unit}</span></div>
      <div className="row wrap mb8" style={{ gap: 10 }}>{t.years.map((y, i) => <span key={y} className="tiny row" style={{ gap: 4 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: COLORS[i + (6 - n)] || COLORS[i], display: 'inline-block' }} />{y}</span>)}</div>
      <div className="col" style={{ gap: 10 }}>
        {t.rows.map((r) => <div key={r.t} className="pyq-trow">
          <div className="small" style={{ minWidth: 0, marginBottom: 3 }}>{r.t}</div>
          <div className="col" style={{ gap: 2 }}>{r.v.map((v, i) => <div key={i} className="row" style={{ gap: 6 }}><div style={{ flex: 1, height: 8, background: 'var(--surface-3)', borderRadius: 4, overflow: 'hidden' }}><div style={{ width: `${((v || 0) / max) * 100}%`, height: '100%', background: COLORS[i + (6 - n)] || COLORS[i], borderRadius: 4 }} /></div><span className="mono tiny" style={{ width: 34, textAlign: 'right' }}>{v == null ? '—' : v}</span></div>)}</div>
        </div>)}
      </div>
      <p className="tiny muted mt8">{t.note}{t.src ? <> Source: <a href={t.src.url} target="_blank" rel="noopener noreferrer">{t.src.label}</a></> : null}</p>
    </div>
  );
}

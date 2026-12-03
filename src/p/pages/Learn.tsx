import { useMemo, useState } from 'react';
import { ArrowLeft, Search, BookOpen, Play, Trophy, ChevronRight } from 'lucide-react';
import { SUBJECTS, topicTree } from '../bank';
import { lessonFor } from '../lessons';
import { useApp } from '../ctx';
import { topicProgress } from '../store';
import { Tile, Mastery } from '../ui/kit';

export default function Learn({ subject }: { subject: string }) {
  const { user } = useApp(); const tree = useMemo(() => topicTree(), []); const prog = useMemo(() => topicProgress(user.id), [user.id]); const [q, setQ] = useState('');
  const info = SUBJECTS.find((s) => s.id === subject);
  if (!info) {
    const all = q ? SUBJECTS.flatMap((s) => (tree[s.id] || []).filter((t) => t.topic.toLowerCase().includes(q.toLowerCase()) || t.subs.some((x) => x.toLowerCase().includes(q.toLowerCase()))).map((t) => ({ s, t }))) : [];
    return (
      <div>
        <div className="page-head"><div><h1>Learn · Practice · Conquer</h1><p>Every topic has three steps: <b>Learn</b> the concept with multiple methods, <b>Practice</b> graded questions with instant solutions, then <b>Conquer</b> a mastery test (80% to pass).</p></div></div>
        <div className="lpc mb8">{[['1 · Learn', 'Simple concept, standard method, shortcut trick and worked examples.', '#6366f1'], ['2 · Practice', 'Easy → Hard questions, instant feedback, solutions in more than one method.', '#f59e0b'], ['3 · Conquer', '15-question mastery test. Score 80% to mark the topic Mastered.', '#10b981']].map(([t, d, c]) => <div key={t} className="step" style={{ cursor: 'default', borderTop: `3px solid ${c}` }}><div className="n" style={{ color: c }}>{t}</div><p className="small muted mt8">{d}</p></div>)}</div>
        <div className="card mt16" style={{ padding: 12 }}><div style={{ position: 'relative' }}><Search size={17} style={{ position: 'absolute', left: 13, top: 12, color: 'var(--muted)' }} /><input className="input" style={{ paddingLeft: 40 }} placeholder="Search any topic or subtopic — e.g. boats, projectile, syllogism, vitamins…" value={q} onChange={(e) => setQ(e.target.value)} /></div></div>
        {q ? <div className="grid gauto mt16">{all.slice(0, 60).map(({ s, t }) => <a key={s.id + t.topic} href={`#/topic/${s.id}/${encodeURIComponent(t.topic)}`} className="card hover row" style={{ color: 'inherit', padding: 14 }}><Tile icon={s.icon} color={s.color} size={34} /><div className="flex1"><div className="bold small">{t.topic}</div><div className="tiny muted">{s.name}</div></div><ChevronRight size={16} className="muted" /></a>)}{!all.length && <p className="muted">No topics found.</p>}</div> :
          <div className="grid gauto mt16">{SUBJECTS.map((s) => { const ts = tree[s.id] || []; const p = prog.filter((x) => x.subject === s.id); const done = p.filter((x) => x.conquered).length; return (
            <a key={s.id} href={'#/learn/' + s.id} className="card hover" style={{ color: 'inherit' }}>
              <div className="row"><Tile icon={s.icon} color={s.color} /><div className="flex1"><div className="bold">{s.name}</div><div className="tiny muted">{s.blurb}</div></div></div>
              <div className="row between mt16"><span className="small muted">{ts.length} topics · {ts.reduce((a, t) => a + t.subs.length, 0)} subtopics</span><span className="badge b-ok">{done} conquered</span></div>
              <div className="mt8" style={{ height: 6, borderRadius: 9, background: 'var(--surface-3)', overflow: 'hidden' }}><div style={{ height: '100%', width: `${ts.length ? (done / ts.length) * 100 : 0}%`, background: s.color }} /></div>
            </a>); })}</div>}
      </div>
    );
  }
  const topics = (tree[subject] || []).filter((t) => !q || t.topic.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <a href="#/learn" className="small bold row" style={{ gap: 4 }}><ArrowLeft size={15} />All subjects</a>
      <div className="page-head"><div className="row"><Tile icon={info.icon} color={info.color} size={52} /><div><h1>{info.name}</h1><p>{info.blurb} · {topics.length} topics</p></div></div><input className="input" style={{ maxWidth: 260 }} placeholder="Filter topics" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="grid gauto">{topics.map((t) => { const p = prog.find((x) => x.subject === subject && x.topic === t.topic); const hasLesson = !!lessonFor(subject, t.topic); const href = `#/topic/${subject}/${encodeURIComponent(t.topic)}`; return (
        <div key={t.topic} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="row between"><div className="bold">{t.topic}</div>{p?.conquered ? <span className="badge b-ok"><Trophy size={11} />Mastered</span> : <Mastery level={p?.level ?? 0} />}</div>
          <div className="tiny muted">{t.subs.slice(0, 5).join(' · ')}{t.subs.length > 5 ? ` +${t.subs.length - 5} more` : ''}</div>
          <div className="row wrap" style={{ gap: 6 }}>{hasLesson && <span className="badge b-pri">Full lesson</span>}{t.gen ? <span className="badge b-ok">Unlimited questions</span> : <span className="badge">{t.count} questions</span>}{p && p.attempted > 0 && <span className="badge">{p.accuracy.toFixed(0)}% · {p.attempted} done</span>}</div>
          <div className="row" style={{ marginTop: 'auto' }}><a className="btn btn-sm btn-soft flex1" href={href}><BookOpen size={14} />Learn</a><a className="btn btn-sm flex1" href={href + '?tab=practice'}><Play size={14} />Practice</a><a className="btn btn-sm flex1" href={href + '?tab=conquer'}><Trophy size={14} />Conquer</a></div>
        </div>); })}</div>
    </div>
  );
}

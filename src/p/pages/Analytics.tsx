import { useMemo, useState } from 'react';
import { Flame, Target, TrendingUp, Trophy, Clock, BarChart2, Keyboard, Mic, BookOpen, PenLine, Search, ChevronRight } from 'lucide-react';
import { useApp } from '../ctx';
import { loadSummaries, streak, topicProgress, loadSkills, todayKey, MASTERY_LABELS } from '../store';
import { SUBJECTS, subjectName } from '../bank';
import { ChartBox, gradientFill, PALETTE } from '../ui/charts';
import { Empty, Mastery, accBadge, Tile, Bar, accColor } from '../ui/kit';
import { fmtTime } from '../analysis';
import LiveRank from '../ui/LiveRank';
import { examKeyOf } from '../cloud';
import { isSignedIn } from '../ui/Gate';

type Tab = 'overview' | 'topics' | 'history' | 'skills';
export default function Analytics({ tab: t0 }: { tab: string }) {
  const { user } = useApp(); const [tab, setTab] = useState<Tab>((['overview', 'topics', 'history', 'skills'].includes(t0) ? t0 : 'overview') as Tab);
  const sums = useMemo(() => loadSummaries(user.id), [user.id]); const st = useMemo(() => streak(user.id), [user.id]); const prog = useMemo(() => topicProgress(user.id), [user.id]); const skills = useMemo(() => loadSkills(user.id), [user.id]);
  const lastExam = [...sums].reverse().find((x) => x.total > 0 && x.max > 0 && (x.kind === 'exam' || x.kind === 'custom' || x.kind === 'daily'));
  const totalQ = sums.reduce((a, s) => a + s.attempted, 0); const acc = totalQ ? (sums.reduce((a, s) => a + s.correct, 0) / totalQ) * 100 : 0;
  return (
    <div className="stack">
      <div className="page-head" style={{ marginBottom: 0 }}><div><h1>Analytics</h1><p>Tests, topics and skills at a glance.</p></div></div>
      <div className="grid g4">
        {[[<Flame key="a" />, '#f97316', `${st.current}d`, `Current streak · best ${st.best}d`], [<Target key="b" />, '#6366f1', sums.length, 'Tests & practice sets'], [<TrendingUp key="c" />, '#10b981', totalQ ? acc.toFixed(1) + '%' : '—', `Accuracy over ${totalQ} questions`], [<Trophy key="d" />, '#d946ef', prog.filter((p) => p.conquered).length, 'Topics conquered']].map(([ic, c, v, l]) => <div key={l as string} className="card kpi"><div className="icon-tile" style={{ background: `color-mix(in srgb, ${c} 14%, transparent)`, color: c as string }}>{ic}</div><div><div className="v">{v}</div><div className="l">{l}</div></div></div>)}
      </div>
      <div className="tabs">{([['overview', 'Overview'], ['topics', 'Mastery map'], ['history', 'History'], ['skills', 'Skills']] as [Tab, string][]).map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'overview' && (sums.length ? <Overview sums={sums} days={st.days} prog={prog} /> : <div className="card"><Empty icon={<BarChart2 size={20} />} title="No data yet" text="Take a test or practice set — charts, trends and your mastery map will build up automatically." action={<a className="btn btn-primary btn-sm" href="#/exams">Start a test</a>} /></div>)}
      {tab === 'overview' && lastExam && isSignedIn() && <LiveRank exam={examKeyOf(lastExam)} pct={lastExam.max ? Math.max(0, (lastExam.score / lastExam.max) * 100) : 0} title={`latest: ${lastExam.title}`.slice(0, 70)} />}
      {tab === 'topics' && <Topics prog={prog} />}
      {tab === 'history' && <History sums={sums} />}
      {tab === 'skills' && <SkillsTab skills={skills} />}
    </div>
  );
}

function Heatmap({ days }: { days: Record<string, number> }) {
  const cells: { k: string; n: number }[] = []; const d = new Date(); d.setDate(d.getDate() - (7 * 20 - 1) - d.getDay());
  for (let i = 0; i < 7 * 21; i++) { const k = todayKey(d); if (d <= new Date()) cells.push({ k, n: days[k] || 0 }); d.setDate(d.getDate() + 1); }
  return <div className="heat">{cells.map((c) => <i key={c.k} title={`${c.k}: ${c.n} activit${c.n === 1 ? 'y' : 'ies'}`} className={c.n ? 'l' + Math.min(4, c.n >= 10 ? 4 : c.n >= 5 ? 3 : c.n >= 2 ? 2 : 1) : ''} />)}</div>;
}

function Overview({ sums, days, prog }: { sums: ReturnType<typeof loadSummaries>; days: Record<string, number>; prog: ReturnType<typeof topicProgress> }) {
  const last = sums.slice(-30);
  const d14 = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = todayKey(d); const ss = sums.filter((s) => s.dateKey === k); return { l: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), n: ss.length, q: ss.reduce((a, s) => a + s.attempted, 0) }; });
  const bySub = SUBJECTS.map((s) => { const ts = sums.flatMap((x) => x.topics.filter((t) => t.subject === s.id)); const att = ts.reduce((a, t) => a + t.attempted, 0); return { s, att, acc: att ? (ts.reduce((a, t) => a + t.correct, 0) / att) * 100 : 0, time: att ? ts.reduce((a, t) => a + t.timeSec, 0) / ts.reduce((a, t) => a + t.total, 0) : 0 }; }).filter((x) => x.att > 0);
  const lv = [0, 1, 2, 3, 4, 5].map((l) => prog.filter((p) => p.level === l).length);
  return (
    <div className="grid g2">
      <div className="card span2"><div className="card-head"><h3>Activity (last 20 weeks)</h3><span className="tiny muted">Tests, practice and skill sessions per day</span></div><Heatmap days={days} /></div>
      <div className="card span2"><div className="card-head"><h3>Score trend</h3><span className="tiny muted">Last {last.length} attempts</span></div><ChartBox height={260} config={{ type: 'line', data: { labels: last.map((s) => new Date(s.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })), datasets: [{ label: 'Score %', data: last.map((s) => Math.round((Math.max(0, s.score) / Math.max(1, s.max)) * 100)), borderColor: '#6366f1', backgroundColor: gradientFill() as never, fill: true, tension: 0.35, pointRadius: 3 }, { label: 'Accuracy %', data: last.map((s) => s.accuracy), borderColor: '#d946ef', tension: 0.35, pointRadius: 2 }] }, options: { scales: { y: { min: 0, max: 100 } } } as never }} /></div>
      <div className="card"><div className="card-head"><h3>Tests per day</h3><span className="tiny muted">Goal: unlimited — aim for 10</span></div><ChartBox height={230} config={{ type: 'bar', data: { labels: d14.map((d) => d.l), datasets: [{ label: 'Tests', data: d14.map((d) => d.n), backgroundColor: '#8b5cf6', borderRadius: 6, maxBarThickness: 22 }] }, options: { scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } } as never }} /></div>
      <div className="card"><div className="card-head"><h3>Subject accuracy</h3></div>{bySub.length >= 3 ? <ChartBox height={230} config={{ type: 'radar', data: { labels: bySub.map((x) => x.s.name.split(' ')[0]), datasets: [{ label: 'Accuracy %', data: bySub.map((x) => Math.round(x.acc)), borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,.2)', pointBackgroundColor: '#6366f1' }] }, options: { scales: { r: { min: 0, max: 100, ticks: { display: false } } } } as never }} /> : <ChartBox height={230} config={{ type: 'bar', data: { labels: bySub.map((x) => x.s.name), datasets: [{ label: 'Accuracy %', data: bySub.map((x) => Math.round(x.acc)), backgroundColor: bySub.map((_, i) => PALETTE[i]), borderRadius: 8, maxBarThickness: 40 }] }, options: { scales: { y: { min: 0, max: 100 } } } as never }} />}</div>
      <div className="card"><div className="card-head"><h3>By subject</h3></div><div className="table-wrap"><table className="table"><thead><tr><th>Subject</th><th>Qs</th><th>Accuracy</th><th>Avg time</th></tr></thead><tbody>{bySub.sort((a, b) => b.att - a.att).map((x) => <tr key={x.s.id}><td className="small bold">{x.s.name}</td><td>{x.att}</td><td><span className={'badge ' + accBadge(x.acc)}>{x.acc.toFixed(0)}%</span></td><td className="small">{Math.round(x.time)}s</td></tr>)}</tbody></table></div></div>
      <div className="card"><div className="card-head"><h3>Mastery levels</h3></div><ChartBox height={230} config={{ type: 'doughnut', data: { labels: MASTERY_LABELS.slice(1), datasets: [{ data: lv.slice(1), backgroundColor: ['#fecaca', '#fde68a', '#a5b4fc', '#818cf8', '#d946ef'], borderWidth: 0 }] }, options: { cutout: '62%' } as never }} /></div>
    </div>
  );
}

function Topics({ prog }: { prog: ReturnType<typeof topicProgress> }) {
  const [q, setQ] = useState('');
  const subs = SUBJECTS.map((s) => ({ s, items: prog.filter((p) => p.subject === s.id && (!q || p.topic.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.level - a.level || b.accuracy - a.accuracy) })).filter((x) => x.items.length);
  if (!prog.length) return <div className="card"><Empty icon={<Trophy size={20} />} title="Mastery map is empty" text="Every topic you practise appears here with a 0–5 mastery level. Pass a Conquer test (80%+) to mark a topic Mastered." action={<a className="btn btn-primary btn-sm" href="#/learn">Open Learn</a>} /></div>;
  return (
    <div className="stack">
      <div className="card row wrap" style={{ padding: 12 }}><div style={{ position: 'relative', flex: 1, minWidth: 200 }}><Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--muted)' }} /><input className="input" style={{ paddingLeft: 36 }} placeholder="Filter topics" value={q} onChange={(e) => setQ(e.target.value)} /></div><div className="row wrap tiny muted">{MASTERY_LABELS.map((l, i) => <span key={l} className="row" style={{ gap: 4 }}><Mastery level={i} />{l}</span>)}</div></div>
      {subs.map(({ s, items }) => (
        <div key={s.id} className="card"><div className="card-head"><h3><Tile icon={s.icon} color={s.color} size={30} />{s.name}</h3><span className="small muted">{items.filter((i) => i.conquered).length}/{items.length} conquered</span></div>
          <div className="grid gauto">{items.map((t) => <a key={t.key} href={`#/topic/${t.subject}/${encodeURIComponent(t.topic)}`} className="row" style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 12, color: 'inherit' }}><div className="flex1"><div className="bold small">{t.topic}</div><div className="row mt8"><Mastery level={t.level} /><span className="tiny muted">{t.label}</span></div></div><div style={{ textAlign: 'right' }}><div className="bold small mono" style={{ color: accColor(t.accuracy) }}>{t.attempted ? t.accuracy.toFixed(0) + '%' : '—'}</div><div className="tiny muted">{t.attempted} Qs</div></div></a>)}</div>
        </div>))}
    </div>
  );
}

function History({ sums }: { sums: ReturnType<typeof loadSummaries> }) {
  const [kind, setKind] = useState(''); const [q, setQ] = useState('');
  const list = sums.slice().reverse().filter((s) => (!kind || s.kind === kind) && (!q || s.title.toLowerCase().includes(q.toLowerCase())));
  if (!sums.length) return <div className="card"><Empty icon={<Clock size={20} />} title="No history yet" text="All your tests and practice sets will be listed here with full reports." /></div>;
  return (
    <div className="card">
      <div className="row wrap mb8"><input className="input" style={{ maxWidth: 280 }} placeholder="Search by title" value={q} onChange={(e) => setQ(e.target.value)} />{['', 'exam', 'custom', 'practice', 'conquer', 'ai'].map((k) => <span key={k} className={'chip' + (kind === k ? ' on' : '')} onClick={() => setKind(k)}>{k || 'All'}</span>)}</div>
      <div className="table-wrap mt12"><table className="table"><thead><tr><th>Test</th><th className="hide-sm">Date</th><th>Score</th><th>Accuracy</th><th className="hide-sm">Time</th><th /></tr></thead><tbody>{list.map((s) => <tr key={s.id} className="click" onClick={() => (location.hash = '#/report/' + s.id)}><td><div className="bold small">{s.title}</div><div className="tiny muted">{s.kind} · {s.level} · {s.total} Qs{s.kind === 'conquer' ? (s.passed ? ' · passed' : ' · not passed') : ''}</div></td><td className="small hide-sm">{new Date(s.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td><td className="mono bold">{s.score}/{s.max}</td><td><span className={'badge ' + accBadge(s.accuracy)}>{s.accuracy}%</span></td><td className="small hide-sm">{fmtTime(s.timeSec)}</td><td><ChevronRight size={16} className="muted" /></td></tr>)}</tbody></table></div>
    </div>
  );
}

function SkillsTab({ skills }: { skills: ReturnType<typeof loadSkills> }) {
  const rows: [string, keyof typeof skills, React.ReactNode, string, string][] = [['Typing speed', 'typing', <Keyboard key="k" />, '#14b8a6', 'WPM'], ['Speaking fluency', 'speaking', <Mic key="m" />, '#ef4444', 'Fluency score'], ['Reading speed', 'reading', <BookOpen key="b" />, '#0ea5e9', 'WPM'], ['Writing', 'writing', <PenLine key="p" />, '#f59e0b', 'Score']];
  return (
    <div className="grid g2">
      {rows.map(([t, k, ic, c, unit]) => { const e = skills[k] || []; return (
        <div key={k} className="card"><div className="card-head"><h3><span style={{ color: c }}>{ic}</span>{t}</h3><span className="small muted">{e.length} sessions{e.length ? ` · best ${Math.max(...e.map((x) => x.score))}` : ''}</span></div>
          {e.length ? <ChartBox height={200} config={{ type: 'line', data: { labels: e.slice(-20).map((x) => new Date(x.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })), datasets: [{ label: unit, data: e.slice(-20).map((x) => x.score), borderColor: c, backgroundColor: `color-mix(in srgb, ${c} 18%, transparent)`, fill: true, tension: 0.35 }] }, options: { scales: { y: { beginAtZero: true } } } as never }} /> : <div className="small muted" style={{ padding: '30px 0', textAlign: 'center' }}>No sessions yet. <a href={k === 'speaking' ? '#/tutor' : `#/skills/${k}`}>Start one</a></div>}
          {e.length > 0 && <div className="mt8"><Bar value={Math.min(100, (e[e.length - 1].score / Math.max(1, Math.max(...e.map((x) => x.score)))) * 100)} color={c} h={6} /><div className="tiny muted mt8">Latest: {e[e.length - 1].score} {unit}</div></div>}
        </div>); })}
      <div className="card span2"><div className="card-head"><h3>Other skills</h3></div><div className="row wrap">{(['vocab', 'ca', 'comm'] as const).map((k) => <span key={k} className="badge b-pri">{k === 'vocab' ? 'Vocabulary' : k === 'ca' ? 'Current affairs quizzes' : 'Communication drills'}: {(skills[k] || []).length}</span>)}</div><p className="tiny muted mt8">{subjectName('english')} test results are tracked under Overview and the Mastery map.</p></div>
    </div>
  );
}

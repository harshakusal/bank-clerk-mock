import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { API_BASE } from '../api';

const KEYK = 'lp.admin.key';
const IST = 'Asia/Kolkata';
const dur = (s: number) => { s = Math.round(s || 0); if (s < 60) return `${s}s`; const m = Math.floor(s / 60); if (m < 60) return `${m}m ${s % 60}s`; return `${Math.floor(m / 60)}h ${m % 60}m`; };
const when = (t: string | null | undefined) => (t ? new Date(t).toLocaleString('en-IN', { timeZone: IST, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }) : '—');
const day = (t: string | null | undefined) => (t ? new Date(t).toLocaleDateString('en-IN', { timeZone: IST, day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const ago = (t: string) => { const s = (Date.now() - +new Date(t)) / 1000; return s < 90 ? 'just now' : s < 3600 ? `${Math.round(s / 60)}m ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)}d ago`; };
const p1 = (n: number | null | undefined) => (n == null || !Number.isFinite(+n) ? '—' : `${Math.round(+n * 10) / 10}%`);
const go = (h: string) => { location.hash = '#/admin' + (h ? '/' + h : ''); };

class AuthErr extends Error {}
async function call<T>(path: string, key: string): Promise<T> {
  const r = await fetch(API_BASE + path, { headers: { 'X-Admin-Key': key } });
  if (r.status === 401) throw new AuthErr('Wrong password');
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j as { error?: string }).error || `Error ${r.status}`); return j as T;
}
function useData<T>(path: string, key: string, onAuth: () => void, every = 0): { d: T | null; err: string; busy: boolean; reload: () => void } {
  const [d, setD] = useState<T | null>(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(true); const [n, setN] = useState(0);
  useEffect(() => { if (!key || !path) { setBusy(false); return; } let on = true; setBusy(true); call<T>(path, key).then((x) => { if (on) { setD(x); setErr(''); } }).catch((e) => { if (e instanceof AuthErr) onAuth(); else if (on) setErr((e as Error).message === 'Failed to fetch' ? 'Cannot reach the server.' : (e as Error).message); }).finally(() => on && setBusy(false)); return () => { on = false; }; }, [path, key, n]); // eslint-disable-line
  useEffect(() => { if (!every || !key) return; const t = setInterval(() => setN((x) => x + 1), every); return () => clearInterval(t); }, [every, key]);
  return { d, err, busy, reload: () => setN((x) => x + 1) };
}

export default function Admin({ path }: { path: string[] }) {
  const [key, setKey] = useState(() => localStorage.getItem(KEYK) || ''); const [input, setInput] = useState(''); const [bad, setBad] = useState(''); const [checking, setChecking] = useState(false);
  useEffect(() => { document.title = 'PrepNova Admin'; }, []);
  const out = useCallback(() => { localStorage.removeItem(KEYK); setKey(''); setBad('That password did not work.'); }, []);
  const tab = path[1] || 'overview'; const TABS: [string, string][] = [['overview', 'Overview'], ['users', 'Users'], ['exams', 'Exams'], ['results', 'Results'], ['export', 'Export']];
  const live = useData<{ live: { count: number } }>(key ? '/admin/overview?range=today' : '', key, out, 30000);
  async function login(e: React.FormEvent) { e.preventDefault(); const k = input.trim(); if (!k) return; setChecking(true); setBad(''); try { await call('/admin/ping', k); localStorage.setItem(KEYK, k); setKey(k); setInput(''); } catch (x) { setBad(x instanceof AuthErr ? 'Wrong password.' : (x as Error).message || 'Could not reach the server.'); } finally { setChecking(false); } }
  if (!key) return (
    <div className="ad-login"><form className="ad-card ad-login-card" onSubmit={login}>
      <div className="ad-logo">P</div><h1>PrepNova Admin</h1><p className="ad-muted">Private. Enter the admin password once — this device will remember it.</p>
      <input className="ad-input" type="password" autoComplete="current-password" placeholder="Admin password" value={input} onChange={(e) => setInput(e.target.value)} autoFocus aria-label="Admin password" />
      {bad && <div className="ad-err" role="alert">{bad}</div>}
      <button className="ad-btn ad-primary" disabled={checking || !input.trim()}>{checking ? 'Checking…' : 'Open dashboard'}</button>
    </form></div>);
  const active = tab === 'user' ? 'users' : tab === 'exam' ? 'exams' : tab;
  return (
    <div className="ad">
      <header className="ad-top"><div className="ad-top-in">
        <div className="ad-brand"><span className="ad-logo sm">P</span><b>PrepNova Admin</b></div>
        <span className="ad-live" title="Active in the last 5 minutes"><i />{live.d ? live.d.live.count : '…'} live</span>
        <button className="ad-btn ad-ghost sm" onClick={() => { localStorage.removeItem(KEYK); setKey(''); }}>Sign out</button>
      </div>
        <nav className="ad-tabs" role="tablist">{TABS.map(([k, l]) => <a key={k} role="tab" aria-selected={active === k} className={active === k ? 'on' : ''} href={'#/admin/' + k}>{l}</a>)}</nav></header>
      <main className="ad-main">
        {tab === 'overview' && <Overview k={key} onAuth={out} />}
        {tab === 'users' && <Users k={key} onAuth={out} />}
        {tab === 'user' && <UserDetail k={key} onAuth={out} pk={decodeURIComponent(path.slice(2).join('/'))} />}
        {tab === 'exams' && <Exams k={key} onAuth={out} />}
        {tab === 'exam' && <ExamDetail k={key} onAuth={out} id={decodeURIComponent(path.slice(2).join('/'))} />}
        {tab === 'results' && <Results k={key} onAuth={out} />}
        {tab === 'export' && <Export k={key} onAuth={out} />}
      </main>
    </div>);
}

type P = { k: string; onAuth: () => void };
const Load = ({ busy, err, d, children }: { busy: boolean; err: string; d: unknown; children: ReactNode }) => (err ? <div className="ad-err">{err}</div> : !d && busy ? <div className="ad-muted ad-pad">Loading…</div> : <>{children}</>);
const Kpi = ({ l, v, s }: { l: string; v: ReactNode; s?: string }) => <div className="ad-kpi"><div className="ad-kl">{l}</div><div className="ad-kv">{v}</div>{s && <div className="ad-ks">{s}</div>}</div>;
const Card = ({ t, r, children }: { t: string; r?: ReactNode; children: ReactNode }) => <section className="ad-card"><div className="ad-ch"><h3>{t}</h3>{r}</div>{children}</section>;
function Bars({ rows, fmt }: { rows: { k: string; n: number; sub?: string }[]; fmt?: (n: number) => string }) { const max = Math.max(1, ...rows.map((r) => r.n)); return rows.length ? <div className="ad-bars">{rows.map((r) => <div key={r.k} className="ad-bar"><div className="ad-bar-l"><span>{r.k}</span><b>{fmt ? fmt(r.n) : r.n}{r.sub ? <small> {r.sub}</small> : null}</b></div><div className="ad-bar-t"><i style={{ width: `${(r.n / max) * 100}%` }} /></div></div>)}</div> : <div className="ad-muted">No data yet.</div>; }

interface Ov { range: string; kpi: { visitors: number; sessions: number; pageviews: number; avg_sec: number; total_sec: number; new_visitors: number; returning_visitors: number; single: number }; daily: { day: string; visitors: number; sessions: number; pageviews: number; secs: number }[]; devices: KN[]; browsers: KN[]; countries: KN[]; sources: KN[]; utm: { source: string | null; medium: string | null; campaign: string | null; n: number }[]; pages: { route: string; views: number; secs: number; visitors: number }[]; events: { name: string; n: number; u: number }[]; started: KN[]; finished: { k: string; title: string; n: number; avg_pct: number }[]; attempts: { n: number; takers: number }; live: { count: number; list: { vid: string; device: string; source: string; route: string }[] }; totals: { visitors: number; users: number; attempts: number; sessions: number; since: string | null } }
type KN = { k: string; n: number };
function Chart({ daily }: { daily: Ov['daily'] }) {
  const max = Math.max(3, ...daily.map((d) => d.visitors)); const W = 600, H = 150, pad = 22, bw = (W - pad) / daily.length;
  return <svg viewBox={`0 0 ${W} ${H + 22}`} className="ad-chart" role="img" aria-label="Daily visitors, last 30 days">
    {[0, 0.5, 1].map((f) => <g key={f}><line x1={pad} x2={W} y1={H - f * (H - 10)} y2={H - f * (H - 10)} className="ad-grid" /><text x={0} y={H - f * (H - 10) + 4} className="ad-ax">{Math.round(max * f)}</text></g>)}
    {daily.map((d, i) => { const h = (d.visitors / max) * (H - 10); const x = pad + i * bw; return <g key={d.day}><rect x={x + 1.5} y={H - h} width={Math.max(2, bw - 3)} height={h} rx={2} className="ad-barc"><title>{`${d.day}: ${d.visitors} visitors · ${d.sessions} sessions · ${d.pageviews} page views · ${dur(d.secs)} total`}</title></rect>{(i % 5 === 0 || i === daily.length - 1) && <text x={x + bw / 2} y={H + 16} textAnchor="middle" className="ad-ax">{d.day.slice(8)}/{d.day.slice(5, 7)}</text>}</g>; })}
  </svg>;
}
function Overview({ k, onAuth }: P) {
  const [range, setRange] = useState<'today' | '7d' | '30d'>('7d'); const { d, err, busy, reload } = useData<Ov>('/admin/overview?range=' + range, k, onAuth, 60000);
  const ev = (n: string) => d?.events.find((e) => e.name === n);
  return <Load busy={busy} err={err} d={d}>{d && <div className="ad-stack">
    <div className="ad-bar-row"><div className="ad-seg">{([['today', 'Today'], ['7d', '7 days'], ['30d', '30 days']] as const).map(([v, l]) => <button key={v} className={range === v ? 'on' : ''} onClick={() => setRange(v)}>{l}</button>)}</div><button className="ad-btn ad-ghost sm" onClick={reload}>{busy ? 'Refreshing…' : 'Refresh'}</button></div>
    <div className="ad-kpis">
      <Kpi l="Visitors" v={d.kpi.visitors} s="unique people" /><Kpi l="Sessions" v={d.kpi.sessions} /><Kpi l="Avg time on site" v={dur(d.kpi.avg_sec)} s="per session" /><Kpi l="Page views" v={d.kpi.pageviews} />
      <Kpi l="New visitors" v={d.kpi.new_visitors} /><Kpi l="Returning" v={d.kpi.returning_visitors} /><Kpi l="Live now" v={d.live.count} s="last 5 min" /><Kpi l="Total time" v={dur(d.kpi.total_sec)} />
    </div>
    <Card t="Daily visitors · last 30 days"><Chart daily={d.daily} /></Card>
    <div className="ad-g2">
      <Card t="What people did" r={<span className="ad-muted sm">{range === 'today' ? 'today' : range}</span>}><div className="ad-acts">
        {[['Sign-ups', ev('signup')?.n], ['Logins', ev('login')?.n], ['Guests', ev('guest')?.n], ['Mocks started', ev('mock_start')?.n], ['Mocks finished', d.attempts.n], ['Solve my problem', ev('solve_use')?.n], ['AI tutor messages', ev('tutor_use')?.n], ['App installed', ev('pwa_install')?.n], ['Demo page views', ev('demo_view')?.n], ['Video plays', ev('video_play')?.n]].map(([l, n]) => <div key={l as string}><b>{n ?? 0}</b><span>{l as string}</span></div>)}</div></Card>
      <Card t="Live right now" r={<span className="ad-live"><i />{d.live.count}</span>}>{d.live.list.length ? <div className="ad-list">{d.live.list.slice(0, 8).map((l, i) => <div key={i}><span>{l.route || '—'}</span><small>{l.device || '?'} · {l.source || 'Direct'}</small></div>)}</div> : <div className="ad-muted">Nobody in the last 5 minutes.</div>}</Card>
    </div>
    <div className="ad-g2"><Card t="Devices"><Bars rows={d.devices} /></Card><Card t="Browsers"><Bars rows={d.browsers} /></Card><Card t="Where they came from"><Bars rows={d.sources} /></Card><Card t="Country"><Bars rows={d.countries} />{d.countries.length === 1 && d.countries[0].k === 'Unknown' && <p className="ad-muted sm">The server does not receive country headers, so it is not available.</p>}</Card></div>
    <Card t="Top pages"><div className="ad-tw"><table className="ad-t"><thead><tr><th>Page</th><th>Views</th><th>Visitors</th><th>Avg time</th></tr></thead><tbody>{d.pages.map((p) => <tr key={p.route}><td data-l="Page" className="ad-wrap">{p.route}</td><td data-l="Views">{p.views}</td><td data-l="Visitors">{p.visitors}</td><td data-l="Avg time">{dur(p.views ? p.secs / p.views : 0)}</td></tr>)}{!d.pages.length && <tr><td colSpan={4} className="ad-muted">No page views yet.</td></tr>}</tbody></table></div></Card>
    <div className="ad-g2"><Card t="Top exams · finished"><Bars rows={d.finished.map((f) => ({ k: f.k.length > 28 ? f.k.slice(0, 27) + '…' : f.k, n: f.n, sub: `avg ${p1(f.avg_pct)}` }))} /></Card><Card t="Top exams · started"><Bars rows={d.started} /></Card></div>
    {d.utm.length > 0 && <Card t="Campaigns (UTM)"><div className="ad-list">{d.utm.map((u, i) => <div key={i}><span>{u.source || '—'} / {u.medium || '—'} / {u.campaign || '—'}</span><b>{u.n}</b></div>)}</div></Card>}
    <p className="ad-muted sm ad-pad">All time: {d.totals.visitors} visitors · {d.totals.sessions} sessions · {d.totals.users} accounts · {d.totals.attempts} finished tests{d.totals.since ? ` · tracking since ${day(d.totals.since)}` : ''}. Times are India time (IST). Visitors who use Do Not Track or ?notrack are not counted.</p>
  </div>}</Load>;
}

interface Person { pk: string; guest: boolean; name: string; email: string | null; goal: string | null; signup_at: string; last_seen: string; logins: number; total_sec: number; sessions: number; mocks: number; avg_pct: number | null }
function Users({ k, onAuth }: P) {
  const { d, err, busy } = useData<{ users: Person[] }>('/admin/users', k, onAuth);
  const [q, setQ] = useState(''); const [sort, setSort] = useState('last_seen'); const [asc, setAsc] = useState(false); const [guests, setGuests] = useState(true);
  const rows = useMemo(() => { const t = q.trim().toLowerCase(); let r = (d?.users || []).filter((u) => (guests || !u.guest) && (!t || `${u.name} ${u.email || ''} ${u.goal || ''}`.toLowerCase().includes(t))); const g = (u: Person): number | string => sort === 'name' ? u.name.toLowerCase() : sort === 'signup_at' ? +new Date(u.signup_at) : sort === 'last_seen' ? +new Date(u.last_seen) : sort === 'avg_pct' ? (u.avg_pct ?? -1) : (u as unknown as Record<string, number>)[sort]; r = [...r].sort((a, b) => { const x = g(a), y = g(b); return (x < y ? -1 : x > y ? 1 : 0) * (asc ? 1 : -1); }); return r; }, [d, q, sort, asc, guests]);
  const n = (d?.users || []).filter((u) => !u.guest).length;
  return <Load busy={busy} err={err} d={d}><div className="ad-stack">
    <div className="ad-toolbar"><input className="ad-input" placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" />
      <select className="ad-input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">{[['last_seen', 'Last seen'], ['signup_at', 'Signed up'], ['total_sec', 'Time spent'], ['mocks', 'Mocks'], ['avg_pct', 'Avg score'], ['name', 'Name']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      <button className="ad-btn" onClick={() => setAsc(!asc)} aria-label="Toggle sort direction">{asc ? '↑ Asc' : '↓ Desc'}</button>
      <label className="ad-check"><input type="checkbox" checked={guests} onChange={(e) => setGuests(e.target.checked)} />Guests</label></div>
    <div className="ad-muted sm">{rows.length} shown · {n} signed-up users</div>
    <div className="ad-tw"><table className="ad-t ad-click"><thead><tr><th>Name</th><th>Email</th><th>Signed up</th><th>Last seen</th><th>Time</th><th>Mocks</th><th>Avg score</th></tr></thead><tbody>{rows.map((u) => <tr key={u.pk} onClick={() => go('user/' + encodeURIComponent(u.pk))}>
      <td data-l="Name" className="ad-name"><a href={'#/admin/user/' + encodeURIComponent(u.pk)}>{u.name}</a>{u.guest && <span className="ad-tag">guest</span>}</td><td data-l="Email" className="ad-wrap">{u.email || '—'}</td><td data-l="Signed up">{day(u.signup_at)}</td><td data-l="Last seen">{ago(u.last_seen)}</td><td data-l="Time">{dur(u.total_sec)}</td><td data-l="Mocks">{u.mocks}</td><td data-l="Avg score">{p1(u.avg_pct)}</td></tr>)}
      {!rows.length && <tr><td colSpan={7} className="ad-muted">{(d?.users.length ?? 0) ? 'No match.' : 'No accounts yet. Users appear here after they sign up or finish a test.'}</td></tr>}</tbody></table></div></div></Load>;
}

interface Att { id: string; at: string; title: string; kind: string; level: string; score: number; max: number; accuracy: number; time_sec: number; total: number; correct: number; wrong: number; skipped: number; challenge: boolean; sections: { name: string; score: number; max: number; correct: number; attempted: number; total: number; timeSec: number }[]; topics: { subject: string; topic: string; attempted: number; correct: number }[] }
const sc = (a: { score: number | string; max: number | string }) => `${Math.round(+a.score * 100) / 100}/${Math.round(+a.max * 100) / 100}`;
function UserDetail({ k, onAuth, pk }: P & { pk: string }) {
  const { d, err, busy } = useData<{ person: Person; sessions: { sid: string; started: string; active_sec: number; pages: number; device: string; browser: string; source: string; country: string | null }[]; attempts: Att[]; events: { ts: string; type: string; route: string; name: string | null; props: Record<string, unknown> | null }[] }>('/admin/people/' + encodeURIComponent(pk), k, onAuth);
  const [open, setOpen] = useState('');
  const tl = useMemo(() => { if (!d) return []; const items: { t: string; txt: string; kind: string }[] = []; d.events.forEach((e) => items.push({ t: e.ts, kind: e.type === 'ev' ? 'event' : 'view', txt: e.type === 'view' ? `Viewed ${e.route}` : `${(e.name || '').replace(/_/g, ' ')}${e.props?.exam ? ' · ' + e.props.exam : ''}${e.props?.src ? ' · ' + e.props.src : ''}` })); d.attempts.forEach((a) => items.push({ t: a.at, kind: 'test', txt: `Finished ${a.title} — ${sc(a)} (${p1((100 * a.score) / (a.max || 1))})` })); if (!d.person.guest) items.push({ t: d.person.signup_at, kind: 'signup', txt: 'Created account' }); return items.sort((a, b) => +new Date(b.t) - +new Date(a.t)).slice(0, 150); }, [d]);
  return <Load busy={busy} err={err} d={d}>{d && <div className="ad-stack">
    <a href="#/admin/users" className="ad-back">← All users</a>
    <Card t={d.person.name} r={d.person.guest ? <span className="ad-tag">guest</span> : null}><div className="ad-prof">
      {!d.person.guest && <><div><span>Email</span><b className="ad-wrap">{d.person.email}</b></div><div><span>Preparing for</span><b>{d.person.goal || '—'}</b></div></>}
      <div><span>{d.person.guest ? 'First seen' : 'Signed up'}</span><b>{when(d.person.signup_at)}</b></div><div><span>Last seen</span><b>{when(d.person.last_seen)}</b></div><div><span>Total time</span><b>{dur(d.person.total_sec)}</b></div><div><span>Sessions</span><b>{d.person.sessions}</b></div><div><span>Mocks</span><b>{d.person.mocks}</b></div><div><span>Avg score</span><b>{p1(d.person.avg_pct)}</b></div></div></Card>
    <Card t={`Exam attempts (${d.attempts.length})`}>{d.attempts.length ? <div className="ad-acc">{d.attempts.map((a) => <div key={a.id} className={'ad-att' + (open === a.id ? ' open' : '')}>
      <button onClick={() => setOpen(open === a.id ? '' : a.id)}><div><b>{a.title}</b><small>{when(a.at)} · {a.kind}{a.challenge ? ' · challenge' : ''} · {a.level}</small></div><div className="ad-att-s"><b>{sc(a)}</b><small>{p1((100 * a.score) / (a.max || 1))}</small></div></button>
      {open === a.id && <div className="ad-att-b"><div className="ad-chips"><span>Accuracy {p1(a.accuracy)}</span><span>Time {dur(a.time_sec)}</span><span>{a.correct} correct</span><span>{a.wrong} wrong</span><span>{a.skipped} skipped</span></div>
        {a.sections.length > 0 && <div className="ad-tw"><table className="ad-t"><thead><tr><th>Section</th><th>Score</th><th>Correct</th><th>Time</th></tr></thead><tbody>{a.sections.map((s) => <tr key={s.name}><td data-l="Section">{s.name}</td><td data-l="Score">{sc(s)}</td><td data-l="Correct">{s.correct}/{s.attempted} tried</td><td data-l="Time">{dur(s.timeSec)}</td></tr>)}</tbody></table></div>}
        {a.topics.length > 0 && <div className="ad-muted sm" style={{ marginTop: 8 }}>Topics: {a.topics.filter((t) => t.attempted).slice(0, 12).map((t) => `${t.topic} ${t.correct}/${t.attempted}`).join(' · ')}</div>}</div>}</div>)}</div> : <div className="ad-muted">No finished tests yet.</div>}</Card>
    <Card t="Activity timeline">{tl.length ? <ol className="ad-tl">{tl.map((e, i) => <li key={i} className={e.kind}><time>{when(e.t)}</time><span>{e.txt}</span></li>)}</ol> : <div className="ad-muted">No activity recorded yet.</div>}</Card>
    <Card t={`Recent visits (${d.sessions.length})`}><div className="ad-list">{d.sessions.slice(0, 10).map((s) => <div key={s.sid}><span>{when(s.started)} · {s.device || '?'} · {s.browser || '?'}</span><small>{dur(s.active_sec)} · {s.pages} pages · {s.source || 'Direct'}</small></div>)}</div></Card>
  </div>}</Load>;
}

interface ExRow { key: string; title: string; kind: string; attempts: number; takers: number; avg_pct: number; top_pct: number; avg_acc: number; avg_time: number; last_at: string }
function Exams({ k, onAuth }: P) {
  const { d, err, busy } = useData<{ exams: ExRow[] }>('/admin/exams', k, onAuth);
  return <Load busy={busy} err={err} d={d}><div className="ad-stack"><div className="ad-tw"><table className="ad-t ad-click"><thead><tr><th>Exam</th><th>Attempts</th><th>People</th><th>Avg score</th><th>Top score</th><th>Avg accuracy</th><th>Avg time</th></tr></thead><tbody>{d?.exams.map((e) => <tr key={e.key} onClick={() => go('exam/' + encodeURIComponent(e.key))}><td data-l="Exam" className="ad-name"><a href={'#/admin/exam/' + encodeURIComponent(e.key)}>{e.title}</a><small className="ad-sub">{e.key}</small></td><td data-l="Attempts">{e.attempts}</td><td data-l="People">{e.takers}</td><td data-l="Avg score">{p1(e.avg_pct)}</td><td data-l="Top score">{p1(e.top_pct)}</td><td data-l="Avg accuracy">{p1(e.avg_acc)}</td><td data-l="Avg time">{dur(e.avg_time)}</td></tr>)}{!d?.exams.length && <tr><td colSpan={7} className="ad-muted">No finished tests yet.</td></tr>}</tbody></table></div></div></Load>;
}
function ExamDetail({ k, onAuth, id }: P & { id: string }) {
  const { d, err, busy } = useData<{ title: string; attempts: number; avg_pct: number; top_pct: number; dist: number[]; topics: { subject: string; topic: string; attempted: number; accuracy: number }[]; sections: { name: string; avg_pct: number; accuracy: number }[]; top: { name: string; score: number; max: number; pct: number; at: string }[]; recent: { at: string; name: string; score: number; max: number; accuracy: number; time_sec: number }[] }>('/admin/exams/' + encodeURIComponent(id), k, onAuth);
  const mx = Math.max(1, ...(d?.dist || [1]));
  return <Load busy={busy} err={err} d={d}>{d && <div className="ad-stack">
    <a href="#/admin/exams" className="ad-back">← All exams</a><h2 className="ad-h2">{d.title}</h2>
    <div className="ad-kpis"><Kpi l="Attempts" v={d.attempts} /><Kpi l="Average score" v={p1(d.avg_pct)} /><Kpi l="Top score" v={p1(d.top_pct)} /></div>
    <Card t="Score distribution"><div className="ad-dist">{d.dist.map((n, i) => <div key={i}><div className="ad-dist-b"><i style={{ height: `${(n / mx) * 100}%` }} /></div><b>{n}</b><span>{i * 10}–{i === 9 ? 100 : i * 10 + 9}%</span></div>)}</div></Card>
    <Card t="Hardest topics" r={<span className="ad-muted sm">lowest accuracy · min 5 answers</span>}>{d.topics.length ? <Bars rows={d.topics.map((t) => ({ k: `${t.topic}`, n: Math.round(t.accuracy), sub: `${t.subject} · ${t.attempted} tried` }))} fmt={(n) => n + '%'} /> : <div className="ad-muted">Not enough answers yet.</div>}</Card>
    <div className="ad-g2"><Card t="Sections">{d.sections.length ? <Bars rows={d.sections.map((s) => ({ k: s.name, n: Math.round(s.avg_pct), sub: `acc ${Math.round(s.accuracy)}%` }))} fmt={(n) => n + '%'} /> : <div className="ad-muted">—</div>}</Card>
      <Card t="Top scorers"><div className="ad-list">{d.top.map((t, i) => <div key={i}><span>{i + 1}. {t.name}</span><b>{p1(t.pct)}</b></div>)}</div></Card></div>
    <Card t="Latest attempts"><div className="ad-list">{d.recent.map((r, i) => <div key={i}><span>{r.name} <small>{when(r.at)}</small></span><small>{sc(r)} · {dur(r.time_sec)}</small></div>)}</div></Card>
  </div>}</Load>;
}

interface Res { id: string; at: string; title: string; kind: string; level: string; score: number; max: number; accuracy: number; time_sec: number; challenge: boolean; pk: string; name: string | null; email: string | null }
function Results({ k, onAuth }: P) {
  const [limit, setLimit] = useState(50); const { d, err, busy } = useData<{ results: Res[]; total: number }>('/admin/results?limit=' + limit, k, onAuth, 60000);
  return <Load busy={busy} err={err} d={d}><div className="ad-stack"><div className="ad-muted sm">Latest attempts across everyone · {d?.total ?? 0} in total</div>
    <div className="ad-tw"><table className="ad-t ad-click"><thead><tr><th>When</th><th>Person</th><th>Exam</th><th>Score</th><th>Accuracy</th><th>Time</th></tr></thead><tbody>{d?.results.map((r) => <tr key={r.pk + r.id} onClick={() => go('user/' + encodeURIComponent(r.pk))}><td data-l="When">{when(r.at)}</td><td data-l="Person" className="ad-name"><a href={'#/admin/user/' + encodeURIComponent(r.pk)}>{r.name || 'Guest …' + r.pk.slice(-5)}</a></td><td data-l="Exam" className="ad-wrap">{r.title}{r.challenge && <span className="ad-tag">challenge</span>}</td><td data-l="Score">{sc(r)} <small>({p1((100 * r.score) / (r.max || 1))})</small></td><td data-l="Accuracy">{p1(r.accuracy)}</td><td data-l="Time">{dur(r.time_sec)}</td></tr>)}{!d?.results.length && <tr><td colSpan={6} className="ad-muted">No results yet.</td></tr>}</tbody></table></div>
    {d && d.results.length < d.total && <button className="ad-btn" onClick={() => setLimit(limit + 100)}>Load more</button>}</div></Load>;
}
function Export({ k, onAuth }: P) {
  const [busy, setBusy] = useState(''); const [err, setErr] = useState('');
  async function dl(file: string) { setBusy(file); setErr(''); try { const r = await fetch(`${API_BASE}/admin/export/${file}`, { headers: { 'X-Admin-Key': k } }); if (r.status === 401) { onAuth(); return; } if (!r.ok) throw new Error('Export failed'); const b = await r.blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `prepnova-${file.replace('.csv', '')}-${new Date().toISOString().slice(0, 10)}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } catch (e) { setErr((e as Error).message); } finally { setBusy(''); } }
  return <div className="ad-stack"><Card t="Export to CSV"><p className="ad-muted">Opens in Excel or Google Sheets. Contains names and emails — keep it private.</p>
    <div className="ad-bar-row" style={{ justifyContent: 'flex-start' }}><button className="ad-btn ad-primary" disabled={!!busy} onClick={() => dl('users.csv')}>{busy === 'users.csv' ? 'Preparing…' : 'Download users.csv'}</button><button className="ad-btn ad-primary" disabled={!!busy} onClick={() => dl('results.csv')}>{busy === 'results.csv' ? 'Preparing…' : 'Download results.csv'}</button></div>{err && <div className="ad-err">{err}</div>}</Card></div>;
}

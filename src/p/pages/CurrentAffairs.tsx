import { useEffect, useMemo, useState } from 'react';
import { Newspaper, RefreshCw, ExternalLink, Play, CheckCircle2, XCircle, Info, Globe2, Calendar, Search, Bookmark, BookmarkCheck, Target, Lightbulb, History, RotateCcw } from 'lucide-react';
import { useApp } from '../ctx';
import { addSkill } from '../store';
import { Note, Spinner } from '../ui/kit';
import { mulberry32, shuffle, hashStr } from '../core';
import { CA, CA_CATS, CA_EXAMS, CA_MONTHS, CA_COMPILED, type CaItem, type CaExam } from '../data/currentAffairs';
import { LockBadge, requireAccount, useSignedIn } from '../ui/Gate';

/* ---------------- live headlines (RSS) — kept as a secondary tab ---------------- */
interface Item { title: string; link: string; date: string; source: string; desc?: string }
const FEEDS = [
  { name: 'The Hindu · National', url: 'https://www.thehindu.com/news/national/feeder/default.rss' },
  { name: 'Indian Express · India', url: 'https://indianexpress.com/section/india/feed/' },
  { name: 'NDTV · India', url: 'https://feeds.feedburner.com/ndtvnews-india-news' },
  { name: 'The Hindu · Business', url: 'https://www.thehindu.com/business/feeder/default.rss' },
  { name: 'The Hindu · Sci-Tech', url: 'https://www.thehindu.com/sci-tech/feeder/default.rss' },
];
const CK = 'lp.ca.cache';
const strip = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
async function fetchFeed(f: (typeof FEEDS)[number]): Promise<Item[]> {
  const r = await fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(f.url)); if (!r.ok) throw new Error(String(r.status));
  const j = await r.json(); if (j.status !== 'ok') throw new Error(j.message || 'feed error');
  return (j.items || []).map((x: { title: string; link: string; pubDate: string; description?: string }) => ({ title: strip(x.title), link: x.link, date: x.pubDate, source: f.name, desc: strip(x.description || '').slice(0, 220) })).filter((x: Item) => x.title && x.date);
}

/* ---------------- helpers ---------------- */
const BMK = 'lp.ca.saved';
const loadSaved = (): string[] => { try { const v = JSON.parse(localStorage.getItem(BMK) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const monthLabel = (m: string) => { const [y, mo] = m.split('-').map(Number); return new Date(y, mo - 1, 1).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }); };
const dayLabel = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const CAT_COLOR: Record<string, string> = { 'Economy, RBI & Banking': '#0f766e', 'National, Polity & Schemes': '#4f46e5', 'Science, ISRO & Tech': '#2563eb', 'International & Summits': '#9333ea', Sports: '#ea580c', 'Awards, Books & Appointments': '#db2777', 'Defence & Security': '#b45309', 'Environment & Geography': '#16a34a' };
const sorted = [...CA].sort((a, b) => (a.date < b.date ? 1 : -1));

type Tab = 'digest' | 'quiz' | 'saved' | 'live';
export default function CurrentAffairs() {
  const signed = useSignedIn();
  const [tab, setTab] = useState<Tab>('digest');
  const [cat, setCat] = useState(''); const [exam, setExam] = useState<'' | CaExam>(''); const [month, setMonth] = useState(''); const [q, setQ] = useState('');
  const [saved, setSaved] = useState<string[]>(loadSaved);
  const toggle = (id: string) => setSaved((s) => { const n = s.includes(id) ? s.filter((x) => x !== id) : [...s, id]; try { localStorage.setItem(BMK, JSON.stringify(n)); } catch { /* ignore */ } return n; });
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return sorted.filter((c) => (!cat || c.cat === cat) && (!exam || c.exams.includes(exam)) && (!month || c.date.startsWith(month)) && (!needle || (c.title + ' ' + c.facts.join(' ') + ' ' + c.angle + ' ' + c.cat).toLowerCase().includes(needle)));
  }, [cat, exam, month, q]);
  const savedItems = sorted.filter((c) => saved.includes(c.id));
  const clearAll = () => { setCat(''); setExam(''); setMonth(''); setQ(''); };
  return (
    <div className="stack ca-page">
      <div className="page-head" style={{ marginBottom: 0 }}><div><h1>Current Affairs — Exam Digest</h1><p>{CA.length} verified exam-relevant updates across {CA_CATS.length} categories, with the exact facts MCQs test. Compiled {CA_COMPILED}.</p></div>
        <a className="btn btn-sm" href="#/pyq"><History size={15} />PYQ &amp; comparisons</a></div>
      <div className="tabs" role="tablist" aria-label="Current affairs views">
        {([['digest', 'Exam Digest', <Newspaper size={15} key="a" />], ['quiz', 'CA Quiz', <Play size={15} key="b" />], ['saved', `Saved (${savedItems.length})`, <Bookmark size={15} key="c" />], ['live', 'Live Headlines', <Globe2 size={15} key="d" />]] as [Tab, string, JSX.Element][]).map(([k, l, ic]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)} data-ca-tab={k}>{ic}{l}</button>)}
      </div>

      {(tab === 'digest') && <>
        <div className="card" style={{ padding: 14 }}>
          <div className="row wrap" style={{ gap: 8 }}>
            <label className="row flex1" style={{ gap: 6, minWidth: 200, position: 'relative' }}><Search size={16} className="muted" /><input className="input" aria-label="Search current affairs" placeholder="Search e.g. repo rate, Nobel, ISRO…" value={q} onChange={(e) => setQ(e.target.value)} data-ca-search /></label>
            <select className="select" style={{ width: 'auto' }} aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} data-ca-month><option value="">All months</option>{CA_MONTHS.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}</select>
            {(cat || exam || month || q) && <button className="btn btn-ghost btn-sm" onClick={clearAll}><RotateCcw size={14} />Reset</button>}
          </div>
          <div className="row wrap chip-scroll mt8" style={{ gap: 6 }} aria-label="Filter by exam">
            <span className="tiny muted bold" style={{ alignSelf: "center", flex: "none", whiteSpace: "nowrap" }}>Exam:</span>
            <button className={'chip' + (!exam ? ' on' : '')} onClick={() => setExam('')} data-ca-exam="All">All</button>
            {CA_EXAMS.map((x) => <button key={x} className={'chip' + (exam === x ? ' on' : '')} onClick={() => setExam(x)} data-ca-exam={x}>{x}</button>)}
          </div>
          <div className="row wrap chip-scroll mt8" style={{ gap: 6 }} aria-label="Filter by category">
            <button className={'chip' + (!cat ? ' on' : '')} onClick={() => setCat('')} data-ca-cat="All">All categories ({CA.length})</button>
            {CA_CATS.map((c) => <button key={c} className={'chip' + (cat === c ? ' on' : '')} onClick={() => setCat(c)} data-ca-cat={c}>{c} ({CA.filter((x) => x.cat === c).length})</button>)}
          </div>
        </div>
        <div className="row between wrap"><span className="small muted" data-ca-count>Showing {list.length} of {CA.length} updates</span>{!signed && <span className="tiny muted row" style={{ gap: 6 }}><Lightbulb size={13} />Free to read. Full CA quizzes need a free account.</span>}</div>
        {list.length ? <div className="grid g2">{list.map((c) => <CaCard key={c.id} c={c} saved={saved.includes(c.id)} onSave={() => toggle(c.id)} />)}</div> : <div className="card empty"><h4>No updates match these filters</h4><button className="btn btn-sm mt12" onClick={clearAll}>Clear filters</button></div>}
      </>}

      {tab === 'saved' && (savedItems.length ? <div className="grid g2">{savedItems.map((c) => <CaCard key={c.id} c={c} saved onSave={() => toggle(c.id)} />)}</div> : <div className="card empty"><Bookmark size={28} className="muted" /><h4>Nothing saved yet</h4><p className="small muted">Tap “Save” on any update to build your revision list. Saved updates stay on this device.</p><button className="btn btn-sm mt12" onClick={() => setTab('digest')}>Browse the digest</button></div>)}

      {tab === 'quiz' && <QuizHub items={list.length ? list : sorted} filtered={list.length !== CA.length} />}
      {tab === 'live' && <LiveHeadlines />}
    </div>
  );
}

function CaCard({ c, saved, onSave }: { c: CaItem; saved: boolean; onSave: () => void }) {
  const col = CAT_COLOR[c.cat] || 'var(--primary)';
  return (
    <article className="card ca-card" data-ca-card={c.id} style={{ borderTop: '3px solid ' + col, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="row wrap" style={{ gap: 6 }}>
        <span className="badge" style={{ background: col + '1a', color: col }}>{c.cat}</span>
        <span className="tiny muted row" style={{ gap: 4 }}><Calendar size={12} />{dayLabel(c.date)}</span>
        <span className="flex1" />
        <button className={'btn btn-sm ' + (saved ? 'btn-soft' : 'btn-ghost')} onClick={onSave} aria-pressed={saved} aria-label={saved ? 'Remove from saved' : 'Save for revision'} data-ca-save>{saved ? <BookmarkCheck size={15} color="var(--primary)" /> : <Bookmark size={15} />}{saved ? 'Saved' : 'Save'}</button>
      </div>
      <h3 style={{ margin: 0, fontSize: 17, lineHeight: 1.35 }}>{c.title}</h3>
      <div className="small bold row" style={{ gap: 6 }}><Target size={14} color="var(--primary)" />Exam key facts</div>
      <ul className="small" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.5 }}>{c.facts.map((f, i) => <li key={i}>{f}</li>)}</ul>
      <div className="note" style={{ padding: '8px 10px' }}><Lightbulb size={15} /><div className="small"><b>Likely exam angle:</b> {c.angle}</div></div>
      <div className="row wrap" style={{ gap: 6 }}>{c.exams.map((x) => <span key={x} className="badge" style={{ fontSize: 11 }}>{x}</span>)}</div>
      <div className="tiny muted">{c.src.url ? <a href={c.src.url} target="_blank" rel="noopener noreferrer">Source: {c.src.label} <ExternalLink size={11} /></a> : <>Source: {c.src.label}</>}</div>
    </article>
  );
}

/* ---------------- quiz ---------------- */
interface QQ { item: CaItem; q: string; opts: string[]; ans: number; exp: string }
function buildQuiz(items: CaItem[], n: number, seedKey: string): QQ[] {
  const r = mulberry32(hashStr(seedKey));
  const pool = shuffle(r, items);
  return pool.slice(0, n).map((c) => { const right = c.q.o[c.q.a]; const opts = shuffle(r, [...c.q.o]); return { item: c, q: c.q.q, opts, ans: opts.indexOf(right), exp: c.q.e }; });
}

function QuizHub({ items, filtered }: { items: CaItem[]; filtered: boolean }) {
  const signed = useSignedIn();
  const [mode, setMode] = useState<'' | 'preview' | 'daily' | 'full' | 'month'>('');
  const [month, setMonth] = useState(CA_MONTHS[0]);
  const today = new Date().toISOString().slice(0, 10);
  const start = (m: 'daily' | 'full' | 'month') => { if (!requireAccount('The full Current Affairs quiz')) return; setMode(m); };
  if (mode) {
    const qs = mode === 'preview' ? buildQuiz(items, 1, 'preview' + items.map((x) => x.id).join()) : mode === 'daily' ? buildQuiz(CA, 5, 'daily' + today) : mode === 'month' ? buildQuiz(CA.filter((c) => c.date.startsWith(month)).length >= 4 ? CA.filter((c) => c.date.startsWith(month)) : CA, 10, 'm' + month + Date.now()) : buildQuiz(items, Math.min(10, items.length), 'full' + Date.now());
    return <QuizRunner qs={qs} preview={mode === 'preview'} title={mode === 'preview' ? 'Free preview question' : mode === 'daily' ? 'Daily CA quiz' : mode === 'month' ? monthLabel(month) + ' quiz' : 'Practice quiz'} onClose={() => setMode('')} />;
  }
  return (
    <div className="stack">
      <div className="grid g3">
        <div className="card" style={{ background: 'var(--grad-soft), var(--surface)' }}><div className="row"><Calendar size={20} color="var(--primary)" /><h3>Daily quiz</h3></div><p className="small muted mt8">5 questions · same for everyone today · instant explanations</p><button className="btn btn-primary btn-sm mt12" data-ca-quiz="daily" onClick={() => start('daily')}><Play size={14} />Start<LockBadge text="" className="btn-lock" /></button></div>
        <div className="card"><div className="row"><Play size={20} color="#d946ef" /><h3>Practice quiz</h3></div><p className="small muted mt8">Up to 10 questions {filtered ? 'from your current filters' : 'from the whole digest'}</p><button className="btn btn-sm mt12" data-ca-quiz="full" onClick={() => start('full')}><Play size={14} />Start<LockBadge text="" className="btn-lock" /></button></div>
        <div className="card"><div className="row"><Calendar size={20} color="#10b981" /><h3>Monthly quiz</h3></div><div className="mt8"><select className="select" aria-label="Quiz month" value={month} onChange={(e) => setMonth(e.target.value)}>{CA_MONTHS.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}</select></div><button className="btn btn-sm mt12" data-ca-quiz="month" onClick={() => start('month')}><Play size={14} />Start<LockBadge text="" className="btn-lock" /></button></div>
      </div>
      {!signed && <Note>Guests can try <b>1 free preview question</b> below. Sign up free to take the full daily, practice and monthly quizzes and save scores.</Note>}
      <div><button className="btn btn-outline btn-sm" data-ca-quiz="preview" onClick={() => setMode('preview')}><Play size={14} />Try a free preview question</button></div>
    </div>
  );
}

function QuizRunner({ qs, title, preview, onClose }: { qs: QQ[]; title: string; preview: boolean; onClose: () => void }) {
  const { user, toast } = useApp();
  const [ans, setAns] = useState<(number | null)[]>(() => Array(qs.length).fill(null)); const [done, setDone] = useState(false);
  const score = qs.filter((q, i) => ans[i] === q.ans).length;
  const answered = ans.filter((a) => a !== null).length;
  return (
    <div className="card fade" data-ca-runner>
      <div className="card-head"><h3>{title} · {qs.length} question{qs.length > 1 ? 's' : ''}</h3><button className="btn btn-ghost btn-sm" onClick={onClose}>Close</button></div>
      {qs.map((q, i) => <div key={i} className="qcard"><div className="bold small">{i + 1}. {q.q}</div><div className="opts" style={{ marginTop: 10 }}>{q.opts.map((o, j) => { let c = 'opt'; if (done) { if (j === q.ans) c += ' right'; else if (ans[i] === j) c += ' wrong'; } else if (ans[i] === j) c += ' sel'; return <button key={j} className={c} disabled={done} style={{ padding: '8px 12px', textAlign: 'left' }} onClick={() => setAns((a) => a.map((x, k) => (k === i ? j : x)))} data-ca-opt><span className="k">{'ABCD'[j]}</span>{o}{done && j === q.ans && <CheckCircle2 size={16} color="var(--ok)" style={{ marginLeft: 'auto' }} />}{done && ans[i] === j && j !== q.ans && <XCircle size={16} color="var(--bad)" style={{ marginLeft: 'auto' }} />}</button>; })}</div>
        {done && <div className="note mt8" data-ca-exp><Info size={15} /><div className="small"><b>Explanation:</b> {q.exp} <span className="muted">({q.item.title} · {dayLabel(q.item.date)})</span></div></div>}</div>)}
      {!done ? <button className="btn btn-primary mt16" disabled={answered < qs.length} data-ca-submit onClick={() => { setDone(true); if (!preview) { addSkill(user.id, 'ca', { at: new Date().toISOString(), score: Math.round((score / qs.length) * 100), detail: { kind: title } }); toast(`Saved: ${score}/${qs.length}`); } }}>Submit{answered < qs.length ? ` (${answered}/${qs.length})` : ''}</button>
        : <div className="note ok mt16" data-ca-score><b>Score: {score}/{qs.length}</b> — {score === qs.length ? 'Perfect! 🎉' : score >= qs.length * 0.6 ? 'Good going. Revise the explanations above.' : 'Revise the key facts and try again.'}</div>}
      {done && preview && <div className="mt12"><button className="btn btn-primary btn-sm" data-ca-unlock onClick={() => requireAccount('The full Current Affairs quiz')}>Unlock full quizzes<LockBadge text="" className="btn-lock" /></button></div>}
    </div>
  );
}

/* ---------------- live headlines ---------------- */
function LiveHeadlines() {
  const [items, setItems] = useState<Item[]>(() => { try { return JSON.parse(localStorage.getItem(CK) || '[]'); } catch { return []; } });
  const [busy, setBusy] = useState(false); const [errs, setErrs] = useState<string[]>([]); const [src, setSrc] = useState(''); const [loaded, setLoaded] = useState(false);
  async function load() {
    setBusy(true); setErrs([]); const res = await Promise.allSettled(FEEDS.map(fetchFeed)); const got: Item[] = []; const bad: string[] = [];
    res.forEach((r, i) => (r.status === 'fulfilled' ? got.push(...r.value) : bad.push(FEEDS[i].name)));
    const map = new Map<string, Item>(); [...got, ...items].forEach((x) => map.set(x.title, x));
    const all = Array.from(map.values()).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 600);
    setItems(all); try { localStorage.setItem(CK, JSON.stringify(all)); } catch { /* ignore */ } setErrs(bad); setBusy(false); setLoaded(true);
  }
  useEffect(() => { if (!loaded) load(); }, []); // eslint-disable-line
  const fmt = (s: string) => { const d = new Date(s.replace(' ', 'T') + (/(Z|[+-]\d\d:?\d\d)$/.test(s) ? '' : 'Z')); return isNaN(+d) ? s : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' IST'; };
  const list = items.filter((x) => !src || x.source === src);
  return (
    <div className="card">
      <div className="card-head"><h3><Newspaper size={18} />Live headlines</h3><div className="row" style={{ gap: 8 }}><select className="select" style={{ width: 'auto' }} value={src} onChange={(e) => setSrc(e.target.value)} aria-label="Source"><option value="">All sources ({items.length})</option>{FEEDS.map((f) => <option key={f.name} value={f.name}>{f.name}</option>)}</select><button className="btn btn-sm" onClick={load} disabled={busy}><RefreshCw size={14} />{busy ? 'Refreshing…' : 'Refresh'}</button></div></div>
      <Note>Raw news headlines for awareness. For exam revision, use the <b>Exam Digest</b> — it lists verified, exam-relevant facts.</Note>
      {errs.length > 0 && <div className="mt8"><Note kind="warn">Couldn't load: {errs.join(', ')}. The free feed service may be rate-limited; try again later.</Note></div>}
      {busy && !items.length ? <Spinner label="Fetching news…" /> : !list.length ? <p className="small muted mt8">No headlines loaded.</p> : <div className="col mt8" style={{ gap: 2 }}>{list.slice(0, 60).map((x) => <a key={x.link + x.title} href={x.link} target="_blank" rel="noopener noreferrer" className="row" style={{ padding: '10px 6px', borderBottom: '1px solid var(--border)', color: 'inherit', alignItems: 'flex-start' }}><div className="flex1"><div className="bold small" style={{ lineHeight: 1.4 }}>{x.title}</div><div className="tiny muted mt8">{x.source} · {fmt(x.date)}</div></div><ExternalLink size={14} className="muted" /></a>)}</div>}
      <p className="tiny muted mt12 row"><Info size={12} />Headlines © their publishers, shown via RSS with links to the original articles.</p>
    </div>
  );
}

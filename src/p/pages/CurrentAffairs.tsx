import { useEffect, useMemo, useState } from 'react';
import { Newspaper, RefreshCw, ExternalLink, Play, CheckCircle2, XCircle, Info, Globe2, Calendar } from 'lucide-react';
import { useApp } from '../ctx';
import { addSkill } from '../store';
import { Note, Spinner } from '../ui/kit';
import { mulberry32, shuffle, hashStr } from '../core';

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
const STOP = new Set('The A An And Of In On For To With From By At As Is Are Was Were Be Has Have Had After Before Over Under Into Amid About Why How What When Who Will Can May Not No New Says Said Its It His Her Their This That These Those Day Days Year Years Govt India Indian'.split(' '));
function keyTerm(title: string): string | null { const caps = title.match(/\b([A-Z][a-zA-Z.-]{2,}(?:\s+[A-Z][a-zA-Z.-]{2,})*)\b/g) || []; const c = caps.filter((w) => !STOP.has(w.split(' ')[0])); return c.sort((a, b) => b.length - a.length)[0] || null; }

export default function CurrentAffairs() {
  const { user, toast } = useApp(); const [items, setItems] = useState<Item[]>(() => { try { return JSON.parse(localStorage.getItem(CK) || '[]'); } catch { return []; } });
  const [busy, setBusy] = useState(false); const [errs, setErrs] = useState<string[]>([]); const [src, setSrc] = useState(''); const [quiz, setQuiz] = useState<'' | 'daily' | 'month'>('');
  async function load() {
    setBusy(true); setErrs([]); const res = await Promise.allSettled(FEEDS.map(fetchFeed)); const got: Item[] = []; const bad: string[] = [];
    res.forEach((r, i) => (r.status === 'fulfilled' ? got.push(...r.value) : bad.push(FEEDS[i].name)));
    const map = new Map<string, Item>(); [...got, ...items].forEach((x) => map.set(x.title, x));
    const cutoff = Date.now() - 62 * 864e5; const all = Array.from(map.values()).filter((x) => new Date(x.date.replace(' ', 'T') + (x.date.includes('Z') || /[+-]\d\d:?\d\d$/.test(x.date) ? '' : 'Z')).getTime() > cutoff || isNaN(Date.parse(x.date))).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 1500);
    setItems(all); localStorage.setItem(CK, JSON.stringify(all)); setErrs(bad); setBusy(false);
  }
  useEffect(() => { load(); }, []); // eslint-disable-line
  const dt = (s: string) => { const d = new Date(s.replace(' ', 'T') + (/(Z|[+-]\d\d:?\d\d)$/.test(s) ? '' : 'Z')); return isNaN(+d) ? s : d; };
  const fmt = (s: string) => { const d = dt(s); return typeof d === 'string' ? d : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' IST'; };
  const list = items.filter((x) => !src || x.source === src);
  const month = new Date().toISOString().slice(0, 7); const monthItems = items.filter((x) => { const d = dt(x.date); return typeof d !== 'string' && d.toISOString().slice(0, 7) === month; });
  const recent = items.filter((x) => { const d = dt(x.date); return typeof d !== 'string' && Date.now() - +d < 2 * 864e5; });
  return (
    <div className="stack">
      <div className="page-head" style={{ marginBottom: 0 }}><div><h1>Current affairs</h1><p>Live headlines fetched from public news RSS feeds, with source and date on every item. Quizzes are built only from these real headlines — nothing is invented.</p></div><button className="btn" onClick={load} disabled={busy}><RefreshCw size={15} />{busy ? 'Refreshing…' : 'Refresh'}</button></div>
      {errs.length > 0 && <Note kind="warn">Couldn't load: {errs.join(', ')}. The free feed service may be rate-limited; try again in a minute.</Note>}
      <div className="grid g3">
        <div className="card" style={{ background: 'var(--grad-soft), var(--surface)' }}><div className="row"><Calendar size={20} color="var(--primary)" /><h3>Daily quiz</h3></div><p className="small muted mt8">10 fill-in-the-blank questions from the last 48 hours of headlines ({recent.length} available).</p><button className="btn btn-primary btn-sm mt12" disabled={recent.length < 6} onClick={() => setQuiz('daily')}><Play size={14} />Start</button></div>
        <div className="card"><div className="row"><Calendar size={20} color="#d946ef" /><h3>Monthly quiz</h3></div><p className="small muted mt8">{new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}: built from headlines saved on this device this month ({monthItems.length}). Visit regularly to grow it.</p><button className="btn btn-sm mt12" disabled={monthItems.length < 6} onClick={() => setQuiz('month')}><Play size={14} />Start</button></div>
        <div className="card"><div className="row"><Globe2 size={20} color="#10b981" /><h3>Static GK</h3></div><p className="small muted mt8">Verified fact bank: polity, history, geography, economy and science.</p><a className="btn btn-sm mt12" href="#/learn/gk">Open GK</a></div>
      </div>
      {quiz && <HeadlineQuiz items={quiz === 'daily' ? recent : monthItems} title={quiz === 'daily' ? 'Daily quiz' : 'Monthly quiz'} onDone={(sc, n) => { addSkill(user.id, 'ca', { at: new Date().toISOString(), score: Math.round((sc / n) * 100), detail: { kind: quiz } }); toast(`Saved: ${sc}/${n}`); }} onClose={() => setQuiz('')} />}
      <div className="card">
        <div className="card-head"><h3><Newspaper size={18} />Headlines</h3><select className="select" style={{ width: 'auto' }} value={src} onChange={(e) => setSrc(e.target.value)}><option value="">All sources ({items.length})</option>{FEEDS.map((f) => <option key={f.name} value={f.name}>{f.name}</option>)}</select></div>
        {busy && !items.length ? <Spinner label="Fetching news…" /> : !list.length ? <p className="small muted">No headlines loaded.</p> : <div className="col" style={{ gap: 2 }}>{list.slice(0, 80).map((x) => <a key={x.link + x.title} href={x.link} target="_blank" rel="noopener noreferrer" className="row" style={{ padding: '10px 6px', borderBottom: '1px solid var(--border)', color: 'inherit', alignItems: 'flex-start' }}><div className="flex1"><div className="bold small" style={{ lineHeight: 1.4 }}>{x.title}</div><div className="tiny muted mt8">{x.source} · {fmt(x.date)}</div></div><ExternalLink size={14} className="muted" /></a>)}</div>}
        <p className="tiny muted mt12 row"><Info size={12} />Headlines © their publishers, shown via RSS with links to the original articles. Fetched through the free rss2json service.</p>
      </div>
    </div>
  );
}

function HeadlineQuiz({ items, title, onDone, onClose }: { items: Item[]; title: string; onDone: (s: number, n: number) => void; onClose: () => void }) {
  const qs = useMemo(() => {
    const r = mulberry32(hashStr(items.map((i) => i.title).join('|').slice(0, 500)) ^ Date.now()); const withTerm = shuffle(r, items).map((x) => ({ x, t: keyTerm(x.title) })).filter((y) => y.t && y.t.length > 3);
    const terms = Array.from(new Set(withTerm.map((y) => y.t!)));
    return withTerm.slice(0, 10).map(({ x, t }) => { const wrong = shuffle(r, terms.filter((z) => z !== t)).slice(0, 3); const opts = shuffle(r, [t!, ...wrong]); return { item: x, q: x.title.replace(t!, '______'), opts, ans: opts.indexOf(t!) }; }).filter((q) => q.opts.length === 4);
  }, [items]);
  const [ans, setAns] = useState<(number | null)[]>(() => Array(10).fill(null)); const [done, setDone] = useState(false);
  const score = qs.filter((q, i) => ans[i] === q.ans).length;
  return (
    <div className="card fade"><div className="card-head"><h3>{title} · {qs.length} questions</h3><button className="btn btn-ghost btn-sm" onClick={onClose}>Close</button></div>
      <p className="small muted mb8">Fill the blank in each real headline. Source and date are shown after you submit.</p>
      {qs.map((q, i) => <div key={i} className="qcard"><div className="bold small">{i + 1}. {q.q}</div><div className="opts" style={{ marginTop: 10 }}>{q.opts.map((o, j) => { let c = 'opt'; if (done) { if (j === q.ans) c += ' right'; else if (ans[i] === j) c += ' wrong'; } else if (ans[i] === j) c += ' sel'; return <button key={j} className={c} disabled={done} style={{ padding: '8px 12px' }} onClick={() => setAns((a) => a.map((x, k) => (k === i ? j : x)))}><span className="k">{'ABCD'[j]}</span>{o}{done && j === q.ans && <CheckCircle2 size={16} color="var(--ok)" style={{ marginLeft: 'auto' }} />}{done && ans[i] === j && j !== q.ans && <XCircle size={16} color="var(--bad)" style={{ marginLeft: 'auto' }} />}</button>; })}</div>{done && <a className="tiny" href={q.item.link} target="_blank" rel="noopener noreferrer">{q.item.source} · {q.item.date} ↗</a>}</div>)}
      {!done ? <button className="btn btn-primary mt16" onClick={() => { setDone(true); onDone(score, qs.length); }}>Submit</button> : <div className="note ok mt16"><b>Score: {score}/{qs.length}</b></div>}
    </div>
  );
}

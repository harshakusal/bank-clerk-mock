import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, ExternalLink, Info, Newspaper, Clock, Flame } from 'lucide-react';
import { Note, Spinner } from '../ui/kit';
import { CA } from '../data/currentAffairs';

/* ---------- Today's Brief: auto-refreshing daily digest built from public RSS feeds (client-side, cached) ---------- */
export type BCat = 'Economy & Banking' | 'Polity & National' | 'Science & Tech' | 'Sports' | 'International' | 'Defence';
export const BCATS: BCat[] = ['Economy & Banking', 'Polity & National', 'Science & Tech', 'International', 'Defence', 'Sports'];
const BCOL: Record<BCat, string> = { 'Economy & Banking': '#0f766e', 'Polity & National': '#4f46e5', 'Science & Tech': '#2563eb', International: '#9333ea', Defence: '#b45309', Sports: '#ea580c' };
export interface BItem { title: string; link: string; ts: number; seen: number; source: string; cat: BCat; score: number; desc?: string }
interface Feed { name: string; url: string; hint?: BCat }
export const BRIEF_FEEDS: Feed[] = [
  { name: 'The Hindu · National', url: 'https://www.thehindu.com/news/national/feeder/default.rss', hint: 'Polity & National' },
  { name: 'The Hindu · Business', url: 'https://www.thehindu.com/business/feeder/default.rss', hint: 'Economy & Banking' },
  { name: 'Mint · Economy', url: 'https://www.livemint.com/rss/economy', hint: 'Economy & Banking' },
  { name: 'ET · Economy', url: 'https://economictimes.indiatimes.com/news/economy/rssfeeds/1373380680.cms', hint: 'Economy & Banking' },
  { name: 'The Hindu · World', url: 'https://www.thehindu.com/news/international/feeder/default.rss', hint: 'International' },
  { name: 'The Hindu · Sci-Tech', url: 'https://www.thehindu.com/sci-tech/feeder/default.rss', hint: 'Science & Tech' },
  { name: 'The Hindu · Sport', url: 'https://www.thehindu.com/sport/feeder/default.rss', hint: 'Sports' },
  { name: 'Indian Express · India', url: 'https://indianexpress.com/section/india/feed/', hint: 'Polity & National' },
];
export const BK = 'lp.ca.brief.v2'; const TTL = 20 * 60 * 1000; const KEEP_MS = 4 * 24 * 3600 * 1000;

const R_DEF = /\b(indian army|army chief|army personnel|army officer|army exercise|army day|navy|naval|air force|iaf|drdo|missile|defence|defense|military|ceasefire|rafale|warship|submarine|border security|bsf|crpf|infiltrat|encounter|terror|soldier|jawan|indian army|brahmos|tejas|fighter jet|line of control|operation sindoor)\b/i;
const R_SPO = /\b(cricket|ipl|bcci|icc|fifa|olympic|olympics|hockey|tennis|badminton|kabaddi|football|test series|world cup|t20|odi|grand slam|chess|wrestling|wrestler|boxing|boxer|athletics|asian games|commonwealth games|paralympic|medal|league|kohli|rohit|bumrah|neeraj|sindhu)\b/i;
const R_SCI = /\b(isro|nasa|satellite|rocket|space|gaganyaan|chandrayaan|artificial intelligence|semiconductor|quantum|scientist|researchers?|vaccine|telescope|robot|genome|supercomputer|cyber|5g|6g|openai|chip|physics|biotech|nuclear|drone|battery|ev\b|climate|species|tiger|wildlife)\b|\bAI\b/i;
const R_ECO = /\b(rbi|reserve bank|repo|inflation|gdp|bank|banks|banking|rupee|sensex|nifty|gst|tax|budget|import|imports|export|exports|forex|fiscal|economy|economic|sebi|upi|npci|loan|msme|tariff|ipo|crude|insurance|irdai|nabard|finance|fdi|mutual fund|pension|epfo|cpi|wpi|trade deal|free trade|shares?|stock)\b/i;
const R_INT = /\b(united nations|china|russia|ukraine|gaza|israel|iran|iraq|g20|brics|summit|trump|pakistan|nepal|bangladesh|sri lanka|maldives|canada|europe|european|imf|world bank|wto|treaty|bilateral|diplomat|foreign minister|white house|kremlin|nato|asean|saudi|taliban|afghanistan|myanmar|japan|australia|germany|france|britain|uk)\b|\b(UN|US|EU|UAE|WHO|OPEC)\b/;
const R_STRONG = /\b(supreme court|high court|bill|act|amendment|ordinance|cabinet|scheme|yojana|mission|policy|commission|committee|summit|agreement|mou|treaty|inaugurat\w*|appointed|appoints|elected|sworn|award|prize|report|index|ranking|rbi|sebi|isro|drdo|gdp|inflation|repo|budget|census|election|record|first|tests?|commission(?:ed|s)?)\b/i;
const R_NOISE = /\b(live updates|live blog|live:|murder|murdered|arrested|rape|actor|actress|film|movie|bollywood|celebrity|viral|horoscope|wedding|divorce|serial|web series|box office|trailer|dies after|stabbed|accident|crash(?:es|ed)?|fire breaks|weather|forecast|photo|photos|video|recaptured|horoscope)\b/i;
const R_WIN = /\b(wins?|won|champions?|title|medal|record|trophy|squad|appointed|captain)\b/i;
export function inferCat(text: string, hint?: BCat): BCat {
  if (R_DEF.test(text)) return 'Defence';
  if (hint === 'Sports' || R_SPO.test(text)) return 'Sports';
  if (R_SCI.test(text)) return 'Science & Tech';
  if (hint === 'Economy & Banking' || R_ECO.test(text)) return 'Economy & Banking';
  if (hint === 'International' || R_INT.test(text)) return 'International';
  return hint || 'Polity & National';
}
const score = (t: string, cat: BCat) => (R_STRONG.test(t) ? 2 : 0) + (R_ECO.test(t) ? 1 : 0) + (R_SCI.test(t) ? 1 : 0) + (cat === 'International' || cat === 'Defence' ? 1 : 0) + (cat === 'Sports' && R_WIN.test(t) ? 1 : 0) + (R_NOISE.test(t) ? -4 : 0);
const strip = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#?[a-z0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const parseTs = (s: string): number => { const d = new Date(s.includes('T') || /[+-]\d\d:?\d\d$|Z$/.test(s) ? s : s.replace(' ', 'T') + 'Z'); return +d; }; // rss2json dates are UTC
async function fetchFeed(f: Feed): Promise<BItem[]> {
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 12000);
  try {
    const r = await fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(f.url), { signal: ac.signal }); if (!r.ok) throw new Error(String(r.status));
    const j = await r.json(); if (j.status !== 'ok') throw new Error(j.message || 'feed error');
    const now = Date.now();
    return (j.items || []).map((x: { title: string; link: string; pubDate: string; description?: string }) => {
      const title = strip(x.title || ''); const desc = strip(x.description || '').slice(0, 200); const ts = x.pubDate ? parseTs(x.pubDate) : NaN;
      const cat = inferCat(title + ' ' + desc.slice(0, 120), f.hint);
      return { title, link: x.link, ts: isNaN(ts) ? now : Math.min(ts, now), seen: now, source: f.name, cat, score: score(title, cat), desc } as BItem;
    }).filter((x: BItem) => x.title.length > 12 && x.link);
  } finally { clearTimeout(t); }
}
interface Cache { at: number; items: BItem[] }
const loadCache = (): Cache => { try { const v = JSON.parse(localStorage.getItem(BK) || 'null'); if (v && Array.isArray(v.items)) return v; } catch { /* ignore */ } return { at: 0, items: [] }; };
const IST = 'Asia/Kolkata';
const istDay = (ms: number) => new Date(ms).toLocaleDateString('en-IN', { timeZone: IST, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const istTime = (ms: number) => new Date(ms).toLocaleTimeString('en-IN', { timeZone: IST, hour: 'numeric', minute: '2-digit' }) + ' IST';
const ago = (ms: number) => { const m = Math.max(0, Math.round((Date.now() - ms) / 60000)); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };

export default function TodaysBrief() {
  const [cache, setCache] = useState<Cache>(loadCache); const [busy, setBusy] = useState(false); const [bad, setBad] = useState<string[]>([]); const [tried, setTried] = useState(false);
  const [cat, setCat] = useState<'' | BCat>(''); const [onlyExam, setOnlyExam] = useState(true); const [, tick] = useState(0);
  async function load() {
    setBusy(true); const got: BItem[] = []; const fails: string[] = [];
    for (let i = 0; i < BRIEF_FEEDS.length; i += 4) {
      const part = BRIEF_FEEDS.slice(i, i + 4); const res = await Promise.allSettled(part.map(fetchFeed));
      res.forEach((r, k) => (r.status === 'fulfilled' ? got.push(...r.value) : fails.push(part[k].name)));
    }
    const prev = loadCache(); const map = new Map<string, BItem>();
    [...prev.items, ...got].forEach((x) => { const k = x.title.toLowerCase(); const o = map.get(k); map.set(k, o ? { ...x, seen: Math.min(o.seen, x.seen) } : x); });
    const cutoff = Date.now() - KEEP_MS; const items = Array.from(map.values()).filter((x) => x.ts >= cutoff).sort((a, b) => b.ts - a.ts).slice(0, 400);
    const next = { at: got.length ? Date.now() : prev.at, items }; if (got.length) { try { localStorage.setItem(BK, JSON.stringify(next)); } catch { /* full */ } }
    setCache(next); setBad(fails); setBusy(false); setTried(true);
  }
  useEffect(() => { if (!cache.at || Date.now() - cache.at > TTL) load(); else setTried(true); const id = setInterval(() => { if (Date.now() - loadCache().at > TTL) load(); tick((n) => n + 1); }, 60000); return () => clearInterval(id); }, []); // eslint-disable-line
  const { list, label, topFive } = useMemo(() => {
    const now = Date.now(); let pool = cache.items.filter((x) => x.ts >= now - 36 * 3600 * 1000); let label = 'last 36 hours';
    if (pool.length < 8) { pool = cache.items.filter((x) => x.ts >= now - 4 * 24 * 3600 * 1000); label = 'last 4 days'; }
    const rel = pool.filter((x) => x.score >= 1);
    const base = onlyExam && rel.length >= 8 ? rel : pool.filter((x) => x.score > -4);
    const per: Record<string, number> = {}; const top = [...base].sort((a, b) => b.score - a.score || b.ts - a.ts).filter((x) => (per[x.cat] = (per[x.cat] || 0) + 1) <= 2).slice(0, 5);
    return { list: base, label, topFive: top };
  }, [cache, onlyExam]);
  const shown = list.filter((x) => !cat || x.cat === cat);
  const counts = (c: BCat) => list.filter((x) => x.cat === c).length;
  const fallback = [...CA].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  return (
    <div className="stack" data-ca-brief>
      <div className="card" style={{ background: 'var(--grad-soft), var(--surface)' }}>
        <div className="card-head"><h3><Newspaper size={18} />Today's Brief · {istDay(Date.now())}</h3>
          <div className="row" style={{ gap: 8 }}><button className="btn btn-sm" onClick={load} disabled={busy} data-ca-refresh><RefreshCw size={14} />{busy ? 'Refreshing…' : 'Refresh'}</button></div></div>
        <p className="small muted" style={{ margin: 0 }}>Fresh Indian &amp; exam-relevant headlines from public news feeds, sorted into exam categories. {cache.at ? <span data-ca-updated><Clock size={12} style={{ verticalAlign: '-2px' }} /> Last updated {istTime(cache.at)} ({ago(cache.at)}) · auto-refreshes every 20 min.</span> : 'Fetching the latest…'}</p>
      </div>
      <Note>Headlines are raw news for awareness. For exam revision use the verified <b>Exam Digest</b> and <b>Monthly Capsule</b> — every fact there is source-checked.</Note>
      {bad.length > 0 && bad.length < BRIEF_FEEDS.length && <Note kind="warn">Some feeds didn't respond ({bad.join(', ')}); showing everything else{cache.items.length ? ' plus your saved copy' : ''}.</Note>}
      {bad.length === BRIEF_FEEDS.length && <Note kind="warn">Couldn't reach the news feeds right now (the free feed service may be busy or you're offline). {cache.items.length ? 'Showing your last saved brief.' : 'Showing the latest verified digest items instead.'}</Note>}
      {busy && !cache.items.length ? <Spinner label="Fetching today's news…" /> : !list.length ? (
        <div className="card" data-ca-brief-fallback><div className="card-head"><h3><Info size={16} />Latest from the verified Exam Digest</h3></div>{tried && <div className="col" style={{ gap: 6 }}>{fallback.map((c) => <div key={c.id} className="small" style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}><span className="badge" style={{ marginRight: 8 }}>{c.cat}</span>{c.title}</div>)}</div>}</div>
      ) : <>
        <div className="card" data-ca-top5>
          <div className="card-head"><h3><Flame size={17} color="#ea580c" />Top 5 to know today</h3><span className="tiny muted">{list.length} stories · {label}</span></div>
          <ol className="small" style={{ margin: 0, paddingLeft: 20, lineHeight: 1.55 }}>{topFive.map((x) => <li key={x.link}><a href={x.link} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>{x.title}</a> <span className="tiny muted">· {x.source}</span></li>)}</ol>
        </div>
        <div className="row wrap chip-scroll" style={{ gap: 6 }} aria-label="Filter by category">
          <button className={'chip' + (!cat ? ' on' : '')} onClick={() => setCat('')} data-ca-bcat="All">All ({list.length})</button>
          {BCATS.map((c) => <button key={c} className={'chip' + (cat === c ? ' on' : '')} style={cat === c ? undefined : { borderColor: BCOL[c] + '66' }} onClick={() => setCat(c)} data-ca-bcat={c}>{c} ({counts(c)})</button>)}
          <label className="chip" style={{ cursor: 'pointer' }}><input type="checkbox" checked={onlyExam} onChange={(e) => setOnlyExam(e.target.checked)} data-ca-onlyexam /> Exam-relevant only</label>
        </div>
        <div className="grid g2">{shown.slice(0, 48).map((x) => (
          <a key={x.link + x.title} className="card ca-brief-card" data-ca-brief-card href={x.link} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', borderTop: '3px solid ' + BCOL[x.cat], display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="row" style={{ gap: 6 }}><span className="badge" style={{ background: BCOL[x.cat] + '1a', color: BCOL[x.cat] }}>{x.cat}</span><span className="flex1" /><ExternalLink size={13} className="muted" /></div>
            <div className="bold" style={{ lineHeight: 1.4 }}>{x.title}</div>
            {x.desc && <div className="small muted" style={{ lineHeight: 1.45 }}>{x.desc.length > 150 ? x.desc.slice(0, 150).trimEnd() + '…' : x.desc}</div>}
            <div className="tiny muted">{x.source} · {ago(x.ts)}</div>
          </a>))}</div>
        {!shown.length && <div className="card empty"><h4>No stories in this category right now</h4></div>}
      </>}
      <p className="tiny muted row" style={{ gap: 6 }}><Info size={12} />Headlines © their publishers, shown via RSS with links to the original articles. Cached on this device so the brief still opens offline.</p>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Newspaper, ExternalLink, Play, Timer, Landmark, FileText, CheckCircle2, XCircle, Info, Globe2, Calendar, Search, Bookmark, BookmarkCheck, Target, Lightbulb, History, RotateCcw } from 'lucide-react';
import { useApp } from '../ctx';
import { addSkill } from '../store';
import { Note } from '../ui/kit';
import { mulberry32, shuffle, hashStr } from '../core';
import { CA, CA_CATS, CA_EXAMS, CA_MONTHS, CA_COMPILED, type CaItem, type CaExam } from '../data/currentAffairs';
import { LockBadge, requireAccount, useSignedIn } from '../ui/Gate';
import TodaysBrief from './CaBrief';
import MonthlyCapsule from './CaCapsule';

/* ---------------- helpers ---------------- */
const BMK = 'lp.ca.saved';
const loadSaved = (): string[] => { try { const v = JSON.parse(localStorage.getItem(BMK) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const monthLabel = (m: string) => { const [y, mo] = m.split('-').map(Number); return new Date(y, mo - 1, 1).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }); };
const dayLabel = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const CAT_COLOR: Record<string, string> = { 'Economy, RBI & Banking': '#0f766e', 'National, Polity & Schemes': '#4f46e5', 'Science, ISRO & Tech': '#2563eb', 'International & Summits': '#9333ea', Sports: '#ea580c', 'Awards, Books & Appointments': '#db2777', 'Defence & Security': '#b45309', 'Environment & Geography': '#16a34a' };
const sorted = [...CA].sort((a, b) => (a.date < b.date ? 1 : -1));

type Tab = 'digest' | 'capsule' | 'quiz' | 'saved' | 'brief';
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
    <div className={'stack ca-page' + (tab === 'capsule' ? ' ca-printing' : '')}>
      <div className="page-head" style={{ marginBottom: 0 }}><div><h1>Current Affairs — Exam Digest</h1><p>{CA.length} verified exam-relevant updates across {CA_CATS.length} categories, with the exact facts MCQs test. Compiled {CA_COMPILED}.</p></div>
        <a className="btn btn-sm" href="#/pyq"><History size={15} />PYQ &amp; comparisons</a></div>
      <div className="tabs" role="tablist" aria-label="Current affairs views">
        {([['digest', 'Exam Digest', <Newspaper size={15} key="a" />], ['brief', "Today's Brief", <Globe2 size={15} key="d" />], ['capsule', 'Monthly Capsule', <FileText size={15} key="e" />], ['quiz', 'CA Quiz & Marathon', <Play size={15} key="b" />], ['saved', `Saved (${savedItems.length})`, <Bookmark size={15} key="c" />]] as [Tab, string, JSX.Element][]).map(([k, l, ic]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)} data-ca-tab={k}>{ic}{l}</button>)}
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
      {tab === 'brief' && <TodaysBrief />}
      {tab === 'capsule' && <MonthlyCapsule />}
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
      <details className="ca-static" data-ca-static open><summary><Landmark size={14} />Static GK &amp; Banking Link <span className="ca-static-anchor">· {c.staticLink.anchor}</span></summary><div className="sl">{c.staticLink.facts.map((f, i) => <div key={i} className="sl-row"><span className="sl-dot" aria-hidden="true">▸</span><span>{f}</span></div>)}</div></details>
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
const MARATHON_SEC_PER_Q = 45;
const fmtClock = (s: number) => { const m = Math.floor(Math.max(0, s) / 60); return String(m).padStart(2, '0') + ':' + String(Math.max(0, s) % 60).padStart(2, '0'); };

function QuizHub({ items, filtered }: { items: CaItem[]; filtered: boolean }) {
  const signed = useSignedIn();
  const [mode, setMode] = useState<'' | 'preview' | 'daily' | 'full' | 'month'>('');
  const [month, setMonth] = useState(CA_MONTHS[0]);
  const [mm, setMm] = useState(''); const [mc, setMc] = useState(''); const [me, setMe] = useState(''); const [msz, setMsz] = useState<'25' | 'full'>('25');
  const [mar, setMar] = useState<{ qs: QQ[]; limit: number; title: string } | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const start = (m: 'daily' | 'full' | 'month') => { if (!requireAccount('The full Current Affairs quiz')) return; setMode(m); };
  const mpool = useMemo(() => CA.filter((c) => (!mm || c.date.startsWith(mm)) && (!mc || c.cat === mc) && (!me || c.exams.includes(me as CaExam))), [mm, mc, me]);
  const mN = Math.min(msz === 'full' ? 50 : 25, mpool.length);
  const startMarathon = () => {
    if (!requireAccount('The Monthly Revision Marathon')) return; if (mN < 5) return;
    const qs = buildQuiz(mpool, mN, 'marathon' + mm + mc + me + Date.now());
    setMar({ qs, limit: mN * MARATHON_SEC_PER_Q, title: 'Revision Marathon · ' + (mm ? monthLabel(mm) : 'All months') + (mc ? ' · ' + mc : '') + (me ? ' · ' + me : '') });
  };
  if (mar) return <QuizRunner qs={mar.qs} preview={false} title={mar.title} marathon limit={mar.limit} onClose={() => setMar(null)} />;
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
      <div className="card" data-ca-marathon style={{ borderTop: '3px solid #ea580c' }}>
        <div className="row"><Timer size={20} color="#ea580c" /><h3>Monthly Revision Marathon</h3><span className="badge" style={{ marginLeft: 8 }}>Timed</span></div>
        <p className="small muted mt8">A timed {MARATHON_SEC_PER_Q}-second-per-question revision run across your chosen month, category and exam. At the end you get an accuracy breakdown by category plus full explanations.</p>
        <div className="row wrap mt8" style={{ gap: 8 }}>
          <select className="select" style={{ width: 'auto' }} aria-label="Marathon month" value={mm} onChange={(e) => setMm(e.target.value)} data-ca-mar-month><option value="">All months</option>{CA_MONTHS.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}</select>
          <select className="select" style={{ width: 'auto' }} aria-label="Marathon category" value={mc} onChange={(e) => setMc(e.target.value)} data-ca-mar-cat><option value="">All categories</option>{CA_CATS.map((c) => <option key={c} value={c}>{c}</option>)}</select>
          <select className="select" style={{ width: 'auto' }} aria-label="Marathon exam" value={me} onChange={(e) => setMe(e.target.value)} data-ca-mar-exam><option value="">All exams</option>{CA_EXAMS.map((x) => <option key={x} value={x}>{x}</option>)}</select>
          <div className="seg" role="group" aria-label="Marathon size"><button className={msz === '25' ? 'on' : ''} onClick={() => setMsz('25')} data-ca-mar-size="25">25 Qs</button><button className={msz === 'full' ? 'on' : ''} onClick={() => setMsz('full')} data-ca-mar-size="full">Full (50)</button></div>
        </div>
        <div className="row between wrap mt12"><span className="small muted" data-ca-mar-info>{mN < 5 ? 'Only ' + mpool.length + ' question' + (mpool.length === 1 ? '' : 's') + ' match — widen the filters (need at least 5).' : mN + ' questions · ' + fmtClock(mN * MARATHON_SEC_PER_Q) + ' minutes' + (mpool.length < (msz === 'full' ? 50 : 25) ? ' (all ' + mpool.length + ' matching)' : '')}</span>
          <button className="btn btn-primary btn-sm" data-ca-quiz="marathon" disabled={signed && mN < 5} onClick={startMarathon}><Play size={14} />Start Marathon<LockBadge text="" className="btn-lock" /></button></div>
      </div>
      {!signed && <Note>Guests can try <b>1 free preview question</b> below. Sign up free to take the full daily, practice, monthly and Marathon quizzes and save scores.</Note>}
      <div><button className="btn btn-outline btn-sm" data-ca-quiz="preview" onClick={() => setMode('preview')}><Play size={14} />Try a free preview question</button></div>
    </div>
  );
}

function QuizRunner({ qs, title, preview, onClose, marathon, limit }: { qs: QQ[]; title: string; preview: boolean; onClose: () => void; marathon?: boolean; limit?: number }) {
  const { user, toast } = useApp();
  const [ans, setAns] = useState<(number | null)[]>(() => Array(qs.length).fill(null)); const [done, setDone] = useState(false);
  const [left, setLeft] = useState(limit ?? 0); const [usedSec, setUsedSec] = useState(0);
  const score = qs.filter((q, i) => ans[i] === q.ans).length;
  const answered = ans.filter((a) => a !== null).length;
  const finish = () => {
    if (done) return; setDone(true); if (limit) setUsedSec(limit - Math.max(0, left));
    if (!preview) { addSkill(user.id, 'ca', { at: new Date().toISOString(), score: Math.round((score / qs.length) * 100), detail: { kind: marathon ? 'Marathon' : title } }); toast(`Saved: ${score}/${qs.length}`); }
  };
  useEffect(() => { if (!limit || done) return; const id = setInterval(() => setLeft((l) => l - 1), 1000); return () => clearInterval(id); }, [limit, done]);
  useEffect(() => { if (limit && left <= 0 && !done) finish(); }, [left]); // eslint-disable-line
  const breakdown = useMemo(() => {
    if (!marathon || !done) return [];
    return CA_CATS.map((c) => { const idx = qs.map((q, i) => (q.item.cat === c ? i : -1)).filter((i) => i >= 0); const ok = idx.filter((i) => ans[i] === qs[i].ans).length; const skip = idx.filter((i) => ans[i] === null).length; return { cat: c, n: idx.length, ok, skip, pct: idx.length ? Math.round((ok / idx.length) * 100) : 0 }; }).filter((x) => x.n);
  }, [done]); // eslint-disable-line
  const weakest = breakdown.filter((b) => b.n >= 2).sort((a, b) => a.pct - b.pct)[0];
  return (
    <div className="card fade" data-ca-runner>
      <div className="card-head"><h3>{title} · {qs.length} question{qs.length > 1 ? 's' : ''}</h3><div className="row" style={{ gap: 8 }}>{limit ? <span className={'badge' + (!done && left <= 60 ? ' bad' : '')} data-ca-timer style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}><Timer size={13} />{done ? 'Time used ' + fmtClock(usedSec) : fmtClock(left)}</span> : null}<button className="btn btn-ghost btn-sm" onClick={onClose}>Close</button></div></div>
      {marathon && !done && <p className="tiny muted" style={{ margin: '0 0 8px' }}>{answered}/{qs.length} answered · the Marathon auto-submits when time runs out. Unanswered questions score 0 (no negative marking).</p>}
      {qs.map((q, i) => <div key={i} className="qcard"><div className="bold small">{i + 1}. {q.q}</div><div className="opts" style={{ marginTop: 10 }}>{q.opts.map((o, j) => { let c = 'opt'; if (done) { if (j === q.ans) c += ' right'; else if (ans[i] === j) c += ' wrong'; } else if (ans[i] === j) c += ' sel'; return <button key={j} className={c} disabled={done} style={{ padding: '8px 12px', textAlign: 'left' }} onClick={() => setAns((a) => a.map((x, k) => (k === i ? j : x)))} data-ca-opt><span className="k">{'ABCD'[j]}</span>{o}{done && j === q.ans && <CheckCircle2 size={16} color="var(--ok)" style={{ marginLeft: 'auto' }} />}{done && ans[i] === j && j !== q.ans && <XCircle size={16} color="var(--bad)" style={{ marginLeft: 'auto' }} />}</button>; })}</div>
        {done && <div className="note mt8" data-ca-exp><Info size={15} /><div className="small"><b>Explanation:</b> {q.exp} <span className="muted">({q.item.title} · {dayLabel(q.item.date)})</span></div></div>}</div>)}
      {!done ? <button className="btn btn-primary mt16" disabled={!marathon && answered < qs.length} data-ca-submit onClick={finish}>{marathon ? 'Submit Marathon' : 'Submit'}{answered < qs.length ? `(${answered}/${qs.length})` : ''}</button>
        : <div className="note ok mt16" data-ca-score><b>Score: {score}/{qs.length}</b> — {score === qs.length ? 'Perfect! 🎉' : score >= qs.length * 0.6 ? 'Good going. Revise the explanations above.' : 'Revise the key facts and try again.'}</div>}
      {done && marathon && (
        <div className="card mt16" data-ca-breakdown style={{ background: 'var(--surface-2, var(--surface))' }}>
          <div className="card-head"><h3>Accuracy by category</h3><span className="tiny muted">{qs.length - answered} skipped</span></div>
          <div className="col" style={{ gap: 10 }}>{breakdown.map((b) => <div key={b.cat} data-ca-bd-row><div className="row between small"><span className="bold">{b.cat}</span><span>{b.ok}/{b.n} · {b.pct}%{b.skip ? ' · ' + b.skip + ' skipped' : ''}</span></div><div style={{ height: 8, borderRadius: 6, background: 'var(--surface-3)', overflow: 'hidden', marginTop: 4 }}><div style={{ width: b.pct + '%', height: '100%', background: CAT_COLOR[b.cat] || 'var(--primary)' }} /></div></div>)}</div>
          {weakest && weakest.pct < 100 && <div className="note mt12"><Lightbulb size={15} /><div className="small"><b>Revise first:</b> {weakest.cat} ({weakest.pct}%). Open the Monthly Capsule for a one-line recap.</div></div>}
        </div>)}
      {done && preview && <div className="mt12"><button className="btn btn-primary btn-sm" data-ca-unlock onClick={() => requireAccount('The full Current Affairs quiz')}>Unlock full quizzes<LockBadge text="" className="btn-lock" /></button></div>}
    </div>
  );
}

import { useState } from 'react';
import { GraduationCap, ArrowRight, Search, SlidersHorizontal, Timer, BarChart2, BookOpenCheck, Sparkles, Mic, Keyboard, FileText, Newspaper, ShieldCheck, ListChecks, Clock, Star } from 'lucide-react';
import { APP_NAME } from '../ctx';
import { stats, SUBJECTS } from '../bank';
import { EXAMS, CATEGORIES, totalQs } from '../exams';
import { Tile } from '../ui/kit';

const go = (hash: string) => { if (!localStorage.getItem('lp.session')) localStorage.setItem('lp.guest', '1'); location.hash = hash; location.reload(); };
const FEAT_COLORS = ['#6366f1', '#8b5cf6', '#0ea5e9', '#10b981', '#d946ef', '#ec4899', '#f59e0b', '#14b8a6', '#ef4444'];
export default function Landing({ onGuest, loggedIn }: { onGuest: () => void; loggedIn?: boolean }) {
  const st = stats(); const [q, setQ] = useState('');
  const popular = EXAMS.filter((e) => e.popular).slice(0, 8);
  const features: [React.ReactNode, string][] = [[<SlidersHorizontal key="1" />, 'Custom tests'], [<Timer key="2" />, 'Real exam interface'], [<BarChart2 key="3" />, 'Detailed reports'], [<BookOpenCheck key="4" />, 'Learn · Practice · Conquer'], [<Sparkles key="5" />, 'AI quiz & doubt solver'], [<Mic key="6" />, 'AI English tutor'], [<Keyboard key="7" />, 'Typing tests'], [<FileText key="8" />, 'Resume ATS check'], [<Newspaper key="9" />, 'Current affairs']];
  const open = (hash: string) => (loggedIn ? (location.hash = hash) : go(hash));
  return (
    <div className="landing">
      <header className="topnav"><div className="tn-inner">
        <a className="tn-brand" href="#/"><span className="brand-mark"><GraduationCap size={19} color="#fff" /></span>{APP_NAME}</a>
        <div className="flex1" />
        {loggedIn ? <a className="btn btn-primary" href="#/home">Dashboard</a> : <><a className="btn btn-ghost hide-sm" href="#/login">Log in</a><a className="btn btn-primary" href="#/register">Sign up free</a></>}
      </div></header>
      <section className="l-hero"><div className="l-hero-in">
        <div>
          <h1>Crack your exam with <em>free mock tests</em></h1>
          <p className="muted mt16" style={{ fontSize: 17 }}>Mocks, practice and AI help for {EXAMS.length}+ exams.</p>
          <form className="l-search mt24" onSubmit={(e) => { e.preventDefault(); open('#/exams?q=' + encodeURIComponent(q)); }}><Search size={20} style={{ margin: '10px 0 0 8px', color: 'var(--muted)', flex: 'none' }} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search SSC CGL, IBPS PO, NEET…" aria-label="Search exams" /><button className="btn btn-primary">Search</button></form>
          <div className="row wrap mt16" style={{ gap: 8 }}>{['Banking', 'SSC', 'Railways', 'UPSC & Defence', 'Teaching', 'Engineering Entrance', 'Medical Entrance', 'Class 10'].map((c) => <button key={c} className="chip" onClick={() => open('#/exams?cat=' + encodeURIComponent(c))}>{c}</button>)}</div>
          {!loggedIn && <div className="row wrap mt24"><a className="btn btn-primary btn-lg" href="#/register">Start free <ArrowRight size={18} /></a><button className="btn btn-lg" onClick={onGuest}>Try as guest</button></div>}
        </div>
        <div className="card hide-sm" style={{ padding: 20, boxShadow: 'var(--shadow-lg)' }}>
          <div className="row between"><span className="badge b-pri">SSC CGL Tier 1</span><span className="badge"><Clock size={12} />41:27</span></div>
          <p className="mt16" style={{ fontWeight: 500 }}>Goods marked 40% above cost get successive discounts of 10% and 5%. Profit %?</p>
          <div className="opts" style={{ marginTop: 12 }}>{['17.8%', '19.7%', '25%', '21.2%'].map((o, i) => <div key={o} className={'opt' + (i === 1 ? ' sel' : '')} style={{ padding: '10px 12px' }}><span className="k">{'ABCD'[i]}</span>{o}</div>)}</div>
          <div className="row mt16" style={{ gap: 6 }}>{Array.from({ length: 10 }, (_, i) => <span key={i} className={'pq ' + (i < 6 ? 'an' : i === 6 ? 'mk' : i === 8 ? 'na' : 'nv')} style={{ width: 28, height: 28, fontSize: 11, display: 'grid', placeItems: 'center' }}>{i + 1}</span>)}</div>
        </div>
      </div></section>
      <section className="section">
        <div className="stat-strip">{[[EXAMS.length + '+', 'Exams'], [SUBJECTS.length, 'Subjects'], [st.topics, 'Topics'], [st.subs, 'Subtopics'], ['∞', 'Fresh questions']].map(([v, l]) => <div key={l as string} className="card"><div className="v" style={{ color: 'var(--primary)' }}>{v}</div><div className="small muted">{l}</div></div>)}</div>
      </section>
      <section className="section" style={{ paddingTop: 8 }}>
        <div className="section-title"><h2>Popular exams</h2><button className="btn btn-sm" onClick={() => open('#/exams')}>View all</button></div>
        <div className="grid gauto">{popular.map((e) => { const cat = CATEGORIES.find((c) => c.id === e.cat)!; return (
          <button key={e.id} className="card hover exam-card" style={{ textAlign: 'left' }} onClick={() => open('#/exam/' + e.id)}>
            <div className="exam-thumb"><Tile icon={cat.icon} color={cat.color} size={40} /><span className="badge b-pri"><Star size={11} />Popular</span></div>
            <h4>{e.short}</h4>
            <div className="meta"><span className="badge"><ListChecks size={12} />{totalQs(e)} Qs</span><span className="badge"><Clock size={12} />{e.minutes} min</span></div>
          </button>); })}</div>
      </section>
      <section className="section" style={{ paddingTop: 8 }}>
        <div className="section-title"><h2>Everything in one place</h2></div>
        <div className="grid gauto-s">{features.map(([ic, t], i) => { const c = FEAT_COLORS[i % FEAT_COLORS.length]; return <div key={t} className="card row" style={{ padding: 16 }}><div className="icon-tile" style={{ background: `color-mix(in srgb, ${c} 14%, transparent)`, color: c }}>{ic}</div><b className="small">{t}</b></div>; })}</div>
      </section>
      <section className="section" style={{ paddingTop: 8 }}>
        <div className="section-title"><h2>Exam categories</h2></div>
        <div className="grid gauto-s">{CATEGORIES.map((c) => <button key={c.id} className="card hover cat-card" style={{ textAlign: 'left' }} onClick={() => open('#/exams?cat=' + encodeURIComponent(c.id))}><Tile icon={c.icon} color={c.color} /><div><div className="bold small">{c.id}</div><div className="tiny muted">{EXAMS.filter((e) => e.cat === c.id).length} exams</div></div></button>)}</div>
      </section>
      <footer className="footer"><div className="row" style={{ justifyContent: 'center', gap: 8 }}><ShieldCheck size={15} />Independent practice platform. Not affiliated with any exam body.</div><div className="mt8"><a href="#/contact">Contact us</a> · <a href="./classic.html">Classic RRB Clerk mock</a></div><div className="mt8 tiny">Built by Ramisetty Harsha Vardhan</div></footer>
    </div>
  );
}

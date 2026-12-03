import { GraduationCap, ArrowRight, SlidersHorizontal, BarChart2, BookOpenCheck, Sparkles, Mic, FileText, Keyboard, Newspaper, Timer, ShieldCheck, Target, CheckCircle2, Flag, Clock } from 'lucide-react';
import { APP_NAME } from '../ctx';
import { stats, SUBJECTS } from '../bank';
import { EXAMS, CATEGORIES } from '../exams';
import { Tile, Ring } from '../ui/kit';

export default function Landing({ onGuest, loggedIn }: { onGuest: () => void; loggedIn?: boolean }) {
  const st = stats();
  const features = [
    { i: <SlidersHorizontal />, c: '#6366f1', t: 'Fully custom tests', d: 'Pick exam, subjects, topics, subtopics, question count, difficulty (Hard is tougher than the real exam), timer and marking.' },
    { i: <Timer />, c: '#0ea5e9', t: 'Real CBT experience', d: 'Question palette, mark for review, section switching, sectional timers and negative marking — like the real exam hall.' },
    { i: <BarChart2 />, c: '#10b981', t: 'Deep reports & analytics', d: 'Topic and subtopic accuracy, time per question, weak areas with fixes, a 7-day study plan and comparison with past attempts.' },
    { i: <BookOpenCheck />, c: '#f59e0b', t: 'Learn · Practice · Conquer', d: 'Every topic: simple concept + multiple methods, graded practice with instant solutions, then a mastery test.' },
    { i: <Sparkles />, c: '#d946ef', t: 'AI test generator & coach', d: 'Type any topic and get a fresh AI quiz, or ask the AI coach how to fix your weak areas. Free, no key needed.' },
    { i: <Mic />, c: '#ef4444', t: 'AI English speaking tutor', d: 'Talk by voice or text in role-plays (interview, office, travel). Get grammar fixes, better phrasing and a fluency score.' },
    { i: <Keyboard />, c: '#14b8a6', t: 'Typing, reading & writing', d: 'SSC/court-style typing tests, timed reading with WPM, essay and letter practice with AI feedback.' },
    { i: <FileText />, c: '#3b82f6', t: 'Resume & ATS checker', d: 'Upload your resume, match it against a job description, fix gaps and build a clean resume PDF.' },
    { i: <Newspaper />, c: '#8b5cf6', t: 'Current affairs from real news', d: 'Daily headlines pulled live from public news feeds with dates, plus a verified static GK bank.' },
  ];
  return (
    <div className="landing">
      <header className="land-nav">
        <div className="brand" style={{ padding: 0 }}><span className="brand-mark"><GraduationCap size={20} /></span><span>{APP_NAME}</span></div>
        <div className="row">{loggedIn ? <a className="btn btn-primary" href="#/home">Go to dashboard <ArrowRight size={16} /></a> : <><a className="btn btn-ghost" href="#/login">Log in</a><a className="btn btn-primary" href="#/register">Create free account</a></>}</div>
      </header>
      <section className="land-hero">
        <div className="fade">
          <div className="pill"><b>Free</b> AI-supported prep for students & job seekers</div>
          <h1>One platform to <span className="grad-text">learn, practise and conquer</span> every exam.</h1>
          <p className="lead">Mock tests for {EXAMS.length}+ exams — Banking, SSC, Railways, UPSC, State PSCs, Teaching, JEE, NEET, EAPCET, CUET, CAT, GATE, Class 10 and Inter — with deep reports, topic mastery, an AI English tutor, typing tests and a resume ATS checker.</p>
          <div className="row wrap">
            {loggedIn ? <a className="btn btn-primary btn-lg" href="#/home">Open dashboard <ArrowRight size={18} /></a> : <a className="btn btn-primary btn-lg" href="#/register">Start free <ArrowRight size={18} /></a>}
            {!loggedIn && <button className="btn btn-lg" onClick={onGuest}>Try as guest</button>}
          </div>
          <div className="row wrap mt16 small muted" style={{ gap: 16 }}><span className="row" style={{ gap: 6 }}><CheckCircle2 size={15} color="var(--ok)" />No limit on tests per day</span><span className="row" style={{ gap: 6 }}><CheckCircle2 size={15} color="var(--ok)" />Answers verified by code</span><span className="row" style={{ gap: 6 }}><CheckCircle2 size={15} color="var(--ok)" />Works on mobile</span></div>
        </div>
        <div className="mock-window fade hide-sm">
          <div className="row between" style={{ padding: '4px 4px 12px' }}><div className="row"><span className="badge b-pri">SSC CGL Tier 1</span><span className="badge">Hard</span></div><span className="badge b-bad"><Clock size={12} /> 41:27</span></div>
          <div className="card" style={{ padding: 16, boxShadow: 'none' }}>
            <div className="tiny muted bold">Question 14 · Quantitative Aptitude · Profit & Loss</div>
            <p className="mt8" style={{ fontWeight: 560 }}>A trader marks goods 40% above cost and gives two successive discounts of 10% and 5%. What is his profit percent?</p>
            <div className="opts" style={{ marginTop: 12 }}>{['17.8%', '19.7%', '25%', '21.2%'].map((o, i) => <div key={o} className={'opt' + (i === 1 ? ' sel' : '')} style={{ padding: '9px 12px' }}><span className="k">{'ABCD'[i]}</span>{o}</div>)}</div>
          </div>
          <div className="row between mt12"><div className="row" style={{ gap: 6 }}>{Array.from({ length: 10 }, (_, i) => <span key={i} className={'pq ' + (i < 6 ? 'an' : i === 6 ? 'mk' : i === 8 ? 'na' : 'nv')} style={{ width: 26, height: 26, fontSize: 11, display: 'grid', placeItems: 'center' }}>{i + 10}</span>)}</div><span className="btn btn-sm btn-soft"><Flag size={13} />Review</span></div>
          <div className="row mt16" style={{ gap: 16 }}><Ring value={78} size={96} stroke={10} label="78%" /><div className="flex1 small"><div className="bold">Report preview</div><div className="muted">Weak: Successive discounts · Mixtures</div><div className="muted">Plan: 7 days · Conquer 2 topics</div></div></div>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 10 }}>
        <div className="stat-strip">
          {[[EXAMS.length, 'exam patterns'], [SUBJECTS.length, 'subjects'], [st.topics, 'topics'], [st.subs, 'subtopics'], [st.generators, 'question generators']].map(([v, l]) => <div key={l as string} className="card"><div className="v grad-text">{v}</div><div className="small muted bold">{l}</div></div>)}
        </div>
        <p className="tiny muted mt12" style={{ textAlign: 'center' }}>Counts are computed live from the question bank. Generators create fresh questions every time; {st.curated}+ hand-written concept questions are also included.</p>
      </section>
      <section className="section">
        <h2>Everything you need, in one place</h2>
        <p className="muted mt8">Built for real preparation — not just a question dump.</p>
        <div className="grid g3 mt24">{features.map((f) => <div key={f.t} className="card feature hover"><div className="icon-tile" style={{ background: `color-mix(in srgb, ${f.c} 14%, transparent)`, color: f.c }}>{f.i}</div><h3 className="mt12">{f.t}</h3><p>{f.d}</p></div>)}</div>
      </section>
      <section className="section">
        <h2>Exam categories</h2>
        <div className="grid gauto-s mt24">{CATEGORIES.map((c) => <div key={c.id} className="card cat-card"><Tile icon={c.icon} color={c.color} /><div><div className="bold small">{c.id}</div><div className="tiny muted">{EXAMS.filter((e) => e.cat === c.id).length} exams</div></div></div>)}</div>
      </section>
      <section className="section">
        <div className="hero"><div className="row between wrap" style={{ gap: 20 }}><div><h2>Ready to start?</h2><p className="muted mt8">Your account and progress are stored privately on this device. No payment, no ads.</p></div><div className="row">{loggedIn ? <a className="btn btn-white btn-lg" href="#/home">Dashboard</a> : <><a className="btn btn-white btn-lg" href="#/register">Create free account</a><button className="btn btn-lg" onClick={onGuest}>Guest mode</button></>}</div></div></div>
      </section>
      <footer className="footer"><div className="row" style={{ justifyContent: 'center', gap: 8 }}><ShieldCheck size={15} /> {APP_NAME} is an independent practice platform and is not affiliated with IBPS, SBI, RBI, SSC, RRB, UPSC, NTA, any State PSC or any other exam body. Exam patterns are approximations of public notifications.</div><div className="mt8"><Target size={13} /> <a href="./classic.html">Classic IBPS RRB Clerk mock</a></div></footer>
    </div>
  );
}

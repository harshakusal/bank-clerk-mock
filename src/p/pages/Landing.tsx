import { useEffect, useRef, useState, type ReactNode } from 'react';
import { GraduationCap, ArrowRight, Shield, Search, Timer, BarChart2, Sparkles, Mic, FilePlus, Swords, History, SlidersHorizontal, ShieldCheck, Zap, Check, X, ChevronDown, Download, Smartphone, Gift, Mail, Code, UserRound, Lock, WifiOff, Star, Play, Route } from 'lucide-react';
import { APP_NAME } from '../ctx';
import { stats } from '../bank';
import { EXAMS, CATEGORIES } from '../exams';
import { Icon } from '../ui/kit';
import { CREATOR, CreatorAvatar } from './Creator';
import { HeroSwitcher, HallSection, CatalogExplorer, AiBento } from './LandingShowcase';
import '../landing.css';
import { SPRINTS } from '../quickquiz';
import { isSignedIn } from '../ui/Gate';

const go = (hash: string) => { if (!localStorage.getItem('lp.session')) localStorage.setItem('lp.guest', '1'); location.hash = hash; location.reload(); };
const IMG = (n: string) => `./shots/${n}.webp`;
const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

/** Reveal-on-scroll + count-up, both skipped when the user prefers reduced motion. */
function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.rv'));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((e) => io.observe(e)); return () => io.disconnect();
  }, []);
}
function Count({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null); const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { setV(to); return; }
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); const t0 = performance.now(); const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1200); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    io.observe(el); return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{v.toLocaleString('en-IN')}{suffix}</span>;
}

function Browser({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  return <div className="lp-browser"><div className="lp-bar"><i /><i /><i /><span>getrighthire.in</span></div><img src={src} alt={alt} width={1200} height={750} loading={eager ? 'eager' : 'lazy'} decoding="async" /></div>;
}
function Phone({ src, alt, eager, className = '' }: { src: string; alt: string; eager?: boolean; className?: string }) {
  return <div className={'lp-phone ' + className}><i className="lp-notch" /><img src={src} alt={alt} width={520} height={1126} loading={eager ? 'eager' : 'lazy'} decoding="async" /></div>;
}

/** Colourful category illustration: tinted gradient scene + icon. */
function CatArt({ icon, color, i }: { icon: string; color: string; i: number }) {
  return (
    <div className="lp-catart" style={{ background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 55%, #ec4899))` }}>
      <svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <circle cx={170 - (i % 3) * 12} cy="18" r="34" fill="rgba(255,255,255,.14)" />
        <circle cx="24" cy={96 - (i % 2) * 10} r="26" fill="rgba(255,255,255,.10)" />
        <g transform="translate(118 44) rotate(-8)"><rect width="56" height="44" rx="6" fill="rgba(255,255,255,.92)" /><rect x="8" y="9" width="32" height="4" rx="2" fill={color} opacity=".7" /><rect x="8" y="18" width="40" height="3" rx="1.5" fill="#cbd5e1" /><rect x="8" y="25" width="34" height="3" rx="1.5" fill="#cbd5e1" /><circle cx="12" cy="35" r="3.5" fill="#10b981" /><rect x="19" y="33.5" width="22" height="3" rx="1.5" fill="#cbd5e1" /></g>
        {[0, 1, 2].map((k) => <circle key={k} cx={92 + k * 9} cy="20" r="2.2" fill="rgba(255,255,255,.55)" />)}
      </svg>
      <span className="lp-caticon"><Icon name={icon} size={26} color="#fff" /></span>
    </div>
  );
}

const STEP_ART = [
  <svg key="a" viewBox="0 0 220 140" aria-hidden="true"><defs><linearGradient id="sa" x1="0" x2="1"><stop offset="0" stopColor="#6366f1" /><stop offset="1" stopColor="#d946ef" /></linearGradient></defs><rect x="20" y="14" width="180" height="30" rx="15" fill="#fff" stroke="#e4e7f1" /><circle cx="40" cy="29" r="7" fill="none" stroke="#8b5cf6" strokeWidth="3" /><rect x="56" y="25" width="80" height="8" rx="4" fill="#e4e7f1" /><rect x="152" y="19" width="40" height="20" rx="10" fill="url(#sa)" />{[0, 1, 2].map((k) => <g key={k} transform={`translate(${20 + k * 62} 58)`}><rect width="54" height="66" rx="10" fill="#fff" stroke="#e4e7f1" /><rect x="10" y="10" width="20" height="20" rx="6" fill={['#6366f1', '#ec4899', '#10b981'][k]} opacity=".85" /><rect x="10" y="38" width="34" height="5" rx="2.5" fill="#cbd5e1" /><rect x="10" y="48" width="24" height="5" rx="2.5" fill="#e4e7f1" /></g>)}</svg>,
  <svg key="b" viewBox="0 0 220 140" aria-hidden="true"><rect x="14" y="10" width="192" height="120" rx="12" fill="#fff" stroke="#e4e7f1" /><rect x="14" y="10" width="192" height="22" rx="12" fill="#12153a" /><rect x="14" y="24" width="192" height="8" fill="#12153a" /><rect x="160" y="16" width="38" height="10" rx="5" fill="#6366f1" /><rect x="26" y="42" width="100" height="6" rx="3" fill="#94a3b8" />{[0, 1, 2, 3].map((k) => <g key={k}><rect x="26" y={56 + k * 17} width="104" height="12" rx="6" fill={k === 1 ? '#eef0ff' : '#f6f7fc'} stroke={k === 1 ? '#6366f1' : '#e4e7f1'} /><circle cx="34" cy={62 + k * 17} r="3" fill={k === 1 ? '#6366f1' : '#cbd5e1'} /></g>)}{Array.from({ length: 12 }, (_, k) => <rect key={k} x={142 + (k % 3) * 18} y={44 + Math.floor(k / 3) * 18} width="13" height="13" rx="4" fill={['#10b981', '#10b981', '#ef4444', '#8b5cf6', '#10b981', '#e4e7f1', '#10b981', '#e4e7f1', '#8b5cf6', '#10b981', '#e4e7f1', '#e4e7f1'][k]} />)}</svg>,
  <svg key="c" viewBox="0 0 220 140" aria-hidden="true"><defs><linearGradient id="sc" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#8b5cf6" /><stop offset="1" stopColor="#ec4899" /></linearGradient></defs><rect x="14" y="10" width="192" height="120" rx="12" fill="#fff" stroke="#e4e7f1" />{[34, 52, 46, 70, 88].map((h, k) => <rect key={k} x={32 + k * 26} y={112 - h} width="16" height={h} rx="5" fill="url(#sc)" opacity={0.45 + k * 0.13} />)}<polyline points="40,86 66,70 92,74 118,50 144,30" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><circle cx="178" cy="40" r="18" fill="#10b981" /><path d="M170 40l6 6 10-12" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>,
];

const FEATURES: { tag: string; color: string; icon: ReactNode; title: string; line: string; ticks: string[]; img: string; to: string }[] = [
  { tag: 'Real exam interface', color: '#6366f1', icon: <Timer size={16} />, title: 'Feels like exam day', line: 'Same screen, same rules, same pressure.', ticks: ['Instructions & candidate header', 'Sectional timing & locking', 'Calculator only where allowed'], img: 'd-cbt', to: '#/exam/ssc-cgl-t1' },
  { tag: 'Detailed reports', color: '#ec4899', icon: <BarChart2 size={16} />, title: 'Know exactly where you lose marks', line: 'Every test ends with a clear report.', ticks: ['Score, accuracy & time per question', 'Topic and subtopic breakdown', 'Weak-area study plan'], img: 'd-report', to: '#/exams' },
  { tag: 'Many ways to solve', color: '#10b981', icon: <Zap size={16} />, title: 'Learn every way. Use the fastest.', line: 'Every topic and every solution shows several methods, with the quickest one marked.', ticks: ['Formula, shortcut, options-elimination & digit-check methods', 'Fastest way badged with an approximate time', 'Simple step-by-step language'], img: 'd-ways', to: 'learn' },
  { tag: 'Solve my problem', color: '#8b5cf6', icon: <Sparkles size={16} />, title: 'Stuck on a question? Paste it.', line: 'AI shows every way to solve it and marks the fastest.', ticks: ['Formula, shortcut and options methods', 'Step-by-step in simple words', 'Final answer with a check'], img: 'd-solve', to: 'solve' },
  { tag: 'Full exam journeys', color: '#0ea5e9', icon: <Route size={16} />, title: 'Prelims to interview. Every stage.', line: 'Bank PO, SSC, Railways, UPSC, JEE, NEET, CAT and more — stage by stage.', ticks: ['Mocks for each written stage', 'Descriptive writing with AI feedback', 'Interview Q&A, AI mock interview, physical & counselling guides'], img: 'd-journey', to: 'journeys' },
  { tag: 'Custom tests', color: '#0ea5e9', icon: <SlidersHorizontal size={16} />, title: 'Build a test in seconds', line: 'Your topics, your level, your time.', ticks: ['Pick subjects & subtopics', 'Easy, moderate or hard', 'Fresh questions every time'], img: 'd-custom', to: '#/build' },
  { tag: 'AI Studio', color: '#8b5cf6', icon: <Sparkles size={16} />, title: 'Type any topic. Get a test.', line: 'Free AI — no key needed.', ticks: ['Prompt-to-test generator', 'AI doubt solver & study coach', 'Use your own key if you like'], img: 'd-ai', to: '#/ai' },
  { tag: 'AI English tutor', color: '#10b981', icon: <Mic size={16} />, title: 'Speak English with confidence', line: 'Talk by voice or text. Get corrections.', ticks: ['Bank & job interview role-plays', 'GD and daily-life practice', 'Instant grammar feedback'], img: 'd-tutor', to: '#/tutor' },
  { tag: 'Create your own exam', color: '#f59e0b', icon: <FilePlus size={16} />, title: 'Any exam. Your pattern.', line: 'Placement, state or college test — you set it up.', ticks: ['Sections, marking & timing', 'Bank topics or AI topics', 'Add your own questions (CSV)'], img: 'd-create', to: '#/create' },
  { tag: 'Challenge a friend', color: '#ef4444', icon: <Swords size={16} />, title: 'Same test. Who wins?', line: 'Share a link on WhatsApp or Telegram.', ticks: ['Identical questions, same order', 'Head-to-head result', 'No sign-up for your friend'], img: 'd-h2h', to: '#/exams' },
  { tag: 'Previous year papers', color: '#14b8a6', icon: <History size={16} />, title: 'Official papers + pattern mocks', line: 'Links to official sources, practice in the same pattern.', ticks: ['NTA, UPSC, SSC, GATE & more', 'Year-wise pattern mocks', 'Our own fresh questions'], img: 'd-pyq', to: '#/pyq' },
];

const COMPARE: [string, ReactNode, string][] = [
  ['Full-length mock tests', 'Free', 'Mostly behind a paid pass'],
  ['Fresh paper on every attempt', <Check key="1" size={18} />, 'Usually a fixed set'],
  ['Create your own exam', <Check key="2" size={18} />, 'Rare'],
  ['Challenge a friend, no sign-up', <Check key="3" size={18} />, 'Rare'],
  ['AI quiz, doubt solver & English tutor', 'Free', 'Often a paid add-on'],
  ['Start without an account', <Check key="4" size={18} />, 'Sign-up required'],
  ['Real exam interface (iON / NTA / OMR / GATE)', <Check key="5" size={18} />, 'One generic screen'],
];

const FAQ: [string, string][] = [
  ['Is it really free?', 'Yes. Every mock, report and AI tool is free. There is no paid plan.'],
  ['Are these official question papers?', 'No. Questions are our own, built in the official pattern. Previous-year papers are linked from official websites.'],
  ['Do I need an account?', 'You can browse the catalog and preview PrepNova as a guest. A free account unlocks full mocks, AI tools, analytics, live peer rank and cloud sync across devices.'],
  ['Where is my data stored?', 'Your attempts are saved on your device and, once you sign in, synced to your free PrepNova account so you can continue anywhere.'],
  ['Does it work on mobile?', 'Yes. It is built mobile-first and can be installed like an app.'],
  ['Which exams are covered?', `${EXAMS.length} exam papers: banking, SSC, railways, UPSC & defence, state PSC, teaching, police, JEE, NEET, all GATE papers, ESE, JE/AE and PSU branch papers, polytechnic & ECET, ICET/LAWCET/EdCET/PGECET, UGC NET, CAT, CLAT, CUET, pharmacy, nursing, agriculture, placements and school boards. Some are marked “Approx.” where the official pattern varies or our bank is still small. Not listed? Build it with AI.`],
  ['How does the AI work?', 'It uses a free AI service by default. You can add your own OpenAI or Gemini key in Settings.'],
];

export default function Landing({ onGuest, loggedIn }: { onGuest: () => void; loggedIn?: boolean }) {
  const st = stats(); const [q, setQ] = useState(''); const [solid, setSolid] = useState(false);
  const [install, setInstall] = useState<{ prompt: () => Promise<void> } | null>(null); const [installHelp, setInstallHelp] = useState(false);
  const open = (hash: string) => (loggedIn ? (location.hash = hash) : go(hash));
  useReveal();
  useEffect(() => { const f = () => setSolid(scrollY > 24); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  useEffect(() => { const f = (e: Event) => { e.preventDefault(); setInstall(e as unknown as { prompt: () => Promise<void> }); }; addEventListener('beforeinstallprompt', f); return () => removeEventListener('beforeinstallprompt', f); }, []);
  const strip = EXAMS.filter((e) => e.popular).concat(EXAMS.filter((e) => !e.popular)).slice(0, 22);
  const cats = CATEGORIES.slice(0, 8);
  const start = loggedIn ? <a className="lp-btn lp-btn-white" href="#/home">Go to dashboard <ArrowRight size={18} /></a> : <a className="lp-btn lp-btn-white" href="#/register">Start free <ArrowRight size={18} /></a>;
  return (
    <div className="lp">
      <header aria-label="Site header" className={'lp-nav' + (solid ? ' solid' : '')}><div className="lp-nav-in">
        <a className="lp-brand" href="#/"><span className="brand-mark"><GraduationCap size={19} color="#fff" /></span>{APP_NAME}</a>
        <nav className="lp-links">{[['interfaces', 'Real interfaces'], ['exams', 'Exams'], ['ai', 'AI engine'], ['features', 'Features'], ['why', 'Why free'], ['pricing', 'Pricing'], ['about', 'About'], ['faq', 'FAQ']].map(([id, l]) => <button key={id} onClick={() => scrollToId(id)}>{l}</button>)}<a className="lp-blog-link" href="./blog/">Blog / Guides</a></nav>
        <div className="flex1" />
        {loggedIn ? <a className="lp-btn lp-btn-sm lp-btn-grad" href="#/home">Dashboard</a> : <><a className="lp-login" href="#/login">Log in</a><a className="lp-btn lp-btn-sm lp-btn-grad" href="#/register">Sign up free</a></>}
      </div></header>

      <main>
      <section className="lp-hero" aria-labelledby="hero-h">
        <div className="lp-blob b1" /><div className="lp-blob b2" /><div className="lp-grid-bg" />
        <div className="lp-hero-in">
          <div className="lp-hero-copy">
            <span className="lp-pill"><Gift size={14} />100% free · TCS iON · NTA · OMR · GATE interfaces</span>
            <div className="lp-apspot" role="region" aria-label="AP Police Constable 2026 exams">
              <div className="lp-apspot-media">
                <img src="./ap-police-banner.webp" alt="Two AP Police Constable aspirants in khaki uniform beside the Indian flag and a glowing digital mock-test dashboard" width={1280} height={720} loading="eager" decoding="async" fetchPriority="high" />
                <span className="lp-apspot-cap">AP Police Constable 2026 · Free mocks + AP GK</span>
              </div>
              <div className="lp-apspot-top"><span className="lp-apspot-live"><i aria-hidden="true" />AP Police Constable 2026 · Recruitment live</span><span className="lp-apspot-date">Prelims: 28 Feb 2027</span></div>
              <div className="lp-apspot-main">
                <span className="lp-apspot-ic" aria-hidden="true"><Shield size={22} color="#fff" /></span>
                <div className="lp-apspot-txt"><b>AP Police Constable (APSLPRB) mock test</b><span>200 questions · 200 marks · 3 hours · OMR · no negative marking · with Andhra Pradesh GK</span></div>
              </div>
              <div className="lp-apspot-cta">
                <a className="lp-btn lp-btn-ap" href={loggedIn ? '#/exam/ap-police-constable-pre' : '#/gate?next=exam%2Fap-police-constable-pre&reason=' + encodeURIComponent('AP Police Constable mock test')}>Start free AP Constable mock <ArrowRight size={17} /></a>
                <a className="lp-apspot-link" href={loggedIn ? '#/pyq?exam=ap-police-constable' : '#/gate?next=pyq%3Fexam%3Dap-police-constable&reason=' + encodeURIComponent('AP Police Constable pattern, cut-offs & syllabus')}>Pattern, syllabus &amp; cut-offs</a>
              </div>
            </div>
            <h1 id="hero-h">Practise on the <span className="lp-hl">exact screen</span> you'll write your exam on</h1>
            <p className="lp-sub">India's real-interface mock test platform — {EXAMS.length}+ exams from Banking and SSC to Police, UPSC, JEE, NEET and GATE, with AI that fixes your weak spots.</p>
            <div className="lp-ctas"><a className="lp-btn lp-btn-white" href={loggedIn ? '#/exams' : '#/register'} onClick={(e) => { if (loggedIn) return; e.preventDefault(); location.hash = '#/gate?next=exams&reason=' + encodeURIComponent('Starting a real-interface mock test'); }}>{!loggedIn && <Lock size={16} />}Start a Real Exam Mock <ArrowRight size={18} /></a>{!loggedIn ? <button className="lp-btn lp-btn-glass" onClick={onGuest}><Play size={16} />Explore as guest</button> : <a className="lp-btn lp-btn-glass" href="#/home">Go to dashboard</a>}</div>
            <div className="lp-chips" aria-label="Popular categories">{['Police Constable', 'Banking', 'SSC', 'Railways', 'UPSC & Defence', 'GATE', 'NEET'].map((c) => <button key={c} onClick={() => open('#/exams?q=' + encodeURIComponent(c))}>{c}</button>)}</div>
            <div className="lp-trust"><span><ShieldCheck size={15} />No card needed</span><span><Lock size={15} />Free account, synced anywhere</span><span><Smartphone size={15} />Works on mobile</span></div>
          </div>
          <HeroSwitcher open={open} onSearch={(qq) => open('#/exams?q=' + encodeURIComponent(qq))} />
        </div>
      </section>

      <section className="lp-quick" aria-labelledby="lp-quick-h" data-landing-quick>
        <div className="lp-quick-in">
          <div className="lp-quick-head"><span className="lp-quick-ic" aria-hidden="true"><Timer size={20} color="#fff" /></span><div><h2 id="lp-quick-h">10-Min Quick Quizzes</h2><p>Only 10 minutes? Take a 15-question sprint — fresh questions every time, instant score &amp; solutions.</p></div></div>
          <div className="lp-quick-row">{SPRINTS.map((s) => <a key={s.id} className="lp-quick-chip" data-sprint={s.id} href={loggedIn || isSignedIn() ? '#/quick/' + s.id : '#/gate?next=' + encodeURIComponent('quick/' + s.id) + '&reason=' + encodeURIComponent('Starting the ' + s.title)}><span className="lp-quick-dot" style={{ background: s.color }}><Icon name={s.icon} size={14} color="#fff" /></span><span><b>{s.short}</b><small>15 Qs · 10 min{s.telugu ? ' · తెలుగు' : ''}</small></span><Play size={14} /></a>)}</div>
        </div>
      </section>

      <section className="lp-marquee" aria-label="Exams covered">
        <div className="lp-marquee-lbl">Mocks for</div>
        <div className="lp-marquee-track"><div className="lp-marquee-row">{strip.concat(strip).map((e, i) => { const c = CATEGORIES.find((x) => x.id === e.cat)!; return <button key={i} className="lp-mchip" tabIndex={i < strip.length ? 0 : -1} aria-hidden={i >= strip.length} onClick={() => open('#/exam/' + e.id)}><span style={{ background: c.color }}><Icon name={c.icon} size={13} color="#fff" /></span>{e.short}</button>; })}</div></div>
      </section>

      <HallSection open={open} />
      <CatalogExplorer open={open} />
      <AiBento open={open} />

      <section className="lp-band rv">
        <div className="lp-band-in">{[[EXAMS.length, '+', 'Exams'], [st.topics, '', 'Topics'], [st.subs, '', 'Subtopics'], [st.generators, '', 'Question generators'], [st.curated, '', 'Hand-checked questions']].map(([v, s, l]) => <div key={l as string}><div className="lp-num"><Count to={v as number} suffix={s as string} /></div><div className="lp-numl">{l}</div></div>)}</div>
      </section>

      <section className="lp-sec">
        <div className="lp-head rv"><span className="lp-eyebrow">How it works</span><h2>Three steps to a better score</h2></div>
        <div className="lp-steps">{[['Pick an exam', 'Search or choose a category.'], ['Take a real mock', 'Timed, sectional, exam-style.'], ['Improve', 'See weak topics. Practise them.']].map(([t, d], i) => <div key={t} className="lp-step rv" style={{ transitionDelay: `${i * 90}ms` }}><div className="lp-step-art">{STEP_ART[i]}</div><span className="lp-step-n">{i + 1}</span><h3>{t}</h3><p>{d}</p></div>)}</div>
      </section>

      <section className="lp-sec lp-features" id="features">
        <div className="lp-head rv"><span className="lp-eyebrow">Features</span><h2>Everything you need in one place</h2></div>
        {FEATURES.map((f, i) => (
          <div key={f.tag} className={'lp-feat rv' + (i % 2 ? ' rev' : '')}>
            <div className="lp-feat-txt">
              <span className="lp-tag" style={{ color: f.color, background: `color-mix(in srgb, ${f.color} 12%, transparent)` }}>{f.icon}{f.tag}</span>
              <h3>{f.title}</h3><p>{f.line}</p>
              <ul>{f.ticks.map((t) => <li key={t}><span style={{ background: f.color }}><Check size={12} color="#fff" /></span>{t}</li>)}</ul>
              <button className="lp-link" style={{ color: f.color }} onClick={() => open(f.to)}>Try it <ArrowRight size={15} /></button>
            </div>
            <div className="lp-feat-img" style={{ ['--c' as string]: f.color }}><Browser src={IMG(f.img)} alt={f.tag + ' screenshot'} /></div>
          </div>
        ))}
      </section>

      <section className="lp-sec" id="why">
        <div className="lp-head rv"><span className="lp-eyebrow">Why we're different</span><h2>More for free</h2></div>
        <div className="lp-compare rv"><table><thead><tr><th /><th className="us">{APP_NAME}</th><th>Typical paid apps</th></tr></thead>
          <tbody>{COMPARE.map(([k, a, b]) => <tr key={k}><td>{k}</td><td className="us">{a}</td><td className="them">{b === 'Rare' ? <><X size={16} /> Rare</> : b}</td></tr>)}</tbody></table></div>
        <p className="lp-fine rv">General comparison with common paid test-series models. Not about any specific app.</p>
      </section>

      <section className="lp-sec" id="pricing" aria-labelledby="pricing-h">
        <div className="lp-head rv"><span className="lp-eyebrow">Plans &amp; Pricing</span><h2 id="pricing-h">Simple pricing in Indian Rupees (INR)</h2><p>All prices are in ₹ (INR). There are no hidden charges.</p></div>
        <div className="lp-price rv">
          <div><span className="lp-eyebrow light">Free Plan · All access</span><div className="lp-price-big">₹0 <small>forever</small></div><p>No trial. No card. No locked mocks.</p></div>
          <ul>{['All mocks & reports', 'AI Studio & English tutor', 'Create & share your own exams', 'Challenge friends'].map((t) => <li key={t}><Check size={16} />{t}</li>)}</ul>
          <div className="lp-price-cta">{start}</div>
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-app rv">
          <div className="lp-app-art"><Phone src={IMG('m-report')} alt="Report on a phone" className="back" /><Phone src={IMG('m-dashboard')} alt="Dashboard on a phone" /></div>
          <div className="lp-app-txt">
            <span className="lp-eyebrow">Install the app</span><h2>Your exam prep, on your home screen</h2>
            <ul>{[[<Zap key="a" size={16} />, 'Opens instantly'], [<WifiOff key="b" size={16} />, 'Loads even on a weak connection'], [<Download key="c" size={16} />, 'No app store, tiny download']].map(([ic, t]) => <li key={t as string}><span>{ic}</span>{t}</li>)}</ul>
            <button className="lp-btn lp-btn-grad" onClick={async () => { if (install) { await install.prompt(); setInstall(null); } else setInstallHelp((v) => !v); }}><Download size={17} />Install app</button>
            {installHelp && <p className="lp-fine left">On Android Chrome: menu ⋮ → <b>Install app</b>. On iPhone Safari: Share → <b>Add to Home Screen</b>.</p>}
          </div>
        </div>
      </section>

      <section className="lp-sec" id="about">
        <div className="lp-creator rv">
          <div className="lp-creator-photo"><CreatorAvatar size={220} /><span className="lp-creator-badge"><Code size={14} />Creator</span></div>
          <div className="lp-creator-txt">
            <span className="lp-eyebrow">About the creator</span>
            <h2>{CREATOR.name}</h2>
            <div className="lp-creator-role">Full-stack & AI engineer · Hyderabad</div>
            <p>About 4 years building products with Node.js, TypeScript, React, Next.js, NestJS, AWS and LangChain. B.Tech, IIIT (2022). Built Mockwin.ai, RightHire and {APP_NAME} — so every student gets quality practice for free.</p>
            <div className="lp-skills">{['Node.js', 'TypeScript', 'React', 'NestJS', 'AWS', 'LangGraph · RAG'].map((s) => <span key={s}>{s}</span>)}</div>
            <div className="lp-creator-cta"><a className="lp-btn lp-btn-grad" href="#/contact"><UserRound size={17} />About & contact</a><a className="lp-btn lp-btn-outline" href={CREATOR.linkedin} target="_blank" rel="noopener">LinkedIn</a><a className="lp-btn lp-btn-outline" href={CREATOR.github} target="_blank" rel="noopener">GitHub</a></div>
          </div>
        </div>
      </section>

      <section className="lp-sec" id="faq">
        <div className="lp-head rv"><span className="lp-eyebrow">FAQ</span><h2>Questions, answered</h2></div>
        <div className="lp-faq">{FAQ.map(([qq, a]) => <details key={qq} className="rv"><summary>{qq}<ChevronDown size={18} /></summary><p>{a}</p></details>)}</div>
      </section>

      <section className="lp-final rv"><div className="lp-final-in"><Star size={22} /><h2>Your next mock is one tap away</h2><div className="lp-ctas center">{start}{!loggedIn && <button className="lp-btn lp-btn-glass" onClick={onGuest}>Try as guest</button>}</div></div></section>

      </main>
      <footer className="lp-foot"><div className="lp-foot-in">
        <div className="lp-foot-brand"><a className="lp-brand light" href="#/"><span className="brand-mark"><GraduationCap size={19} color="#fff" /></span>{APP_NAME}</a><p>Free mock tests, reports and AI help for Indian exams.</p><p className="lp-fine left"><ShieldCheck size={13} /> Independent practice platform. Not affiliated with any exam body.</p></div>
        <div><h4>Exams</h4>{['Banking', 'SSC', 'Railways', 'UPSC & Defence', 'Engineering Entrance', 'Medical Entrance'].map((c) => <button key={c} onClick={() => open('#/exams?cat=' + encodeURIComponent(c))}>{c}</button>)}</div>
        <div><h4>Features</h4>{[['Custom test', '#/build'], ['AI Studio', '#/ai'], ['English tutor', '#/tutor'], ['Create your exam', '#/create'], ['Challenges', '#/challenges']].map(([l, h]) => <button key={l} onClick={() => open(h)}>{l}</button>)}</div>
        <div><h4>Company &amp; Legal</h4><a href="#/contact">About & contact</a><a href="./blog/">Blog / Guides</a><a href="./about.html">About &amp; Team</a><a href="./contact.html">Contact Us</a><a href="./privacy.html">Privacy Policy</a><a href="./terms.html">Terms &amp; Conditions</a><a href="./refund.html">Cancellation &amp; Refund Policy</a><a href="./shipping.html">Shipping &amp; Delivery Policy</a><a href={'mailto:' + CREATOR.email}><Mail size={13} /> Email</a><a href={CREATOR.github} target="_blank" rel="noopener">GitHub</a><a href="./classic.html">Classic RRB Clerk mock</a></div>
      </div><div className="lp-foot-bot">© {new Date().getFullYear()} {APP_NAME} · <a className="lp-op-badge" href="./about.html">Operated by Harsha Vardhan Ramisetty &amp; Team</a> · Hyderabad, India</div></footer>
    </div>
  );
}

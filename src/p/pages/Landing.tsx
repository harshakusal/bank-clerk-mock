import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  GraduationCap,
  ArrowRight,
  Shield,
  Search,
  Timer,
  BarChart2,
  Sparkles,
  Mic,
  FilePlus,
  Swords,
  History,
  SlidersHorizontal,
  ShieldCheck,
  Zap,
  Check,
  X,
  ChevronDown,
  Download,
  Smartphone,
  Mail,
  UserRound,
  Lock,
  WifiOff,
  Play,
  Route,
  Menu,
} from 'lucide-react';
import { APP_NAME } from '../ctx';
import { stats } from '../bank';
import { EXAMS } from '../exams';
import { Icon } from '../ui/kit';
import { CREATOR, CreatorAvatar } from './Creator';
import { HeroSwitcher, HallSection, CatalogExplorer, AiBento } from './LandingShowcase';
import '../landing.css';
import { SPRINTS } from '../quickquiz';
import { isSignedIn } from '../ui/Gate';

const go = (hash: string) => {
  if (!localStorage.getItem('lp.session')) localStorage.setItem('lp.guest', '1');
  location.hash = hash;
  location.reload();
};
const IMG = (n: string) => `./shots/${n}.webp`;
const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.rv'));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -6% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

function Count({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setV(to);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1000);
        setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return (
    <span ref={ref}>
      {v.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

function Browser({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  return (
    <div className="lp-browser">
      <div className="lp-bar">
        <i />
        <i />
        <i />
        <span>getrighthire.in</span>
      </div>
      <img src={src} alt={alt} width={1200} height={750} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </div>
  );
}

function Phone({ src, alt, eager, className = '' }: { src: string; alt: string; eager?: boolean; className?: string }) {
  return (
    <div className={'lp-phone ' + className}>
      <i className="lp-notch" />
      <img src={src} alt={alt} width={520} height={1126} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </div>
  );
}

const SPOTLIGHT_FEATURES: {
  id: string;
  label: string;
  icon: ReactNode;
  title: string;
  desc: string;
  ticks: string[];
  img: string;
  to: string;
}[] = [
  {
    id: 'reports',
    label: 'Detailed Reports',
    icon: <BarChart2 size={16} />,
    title: 'Know exactly where you lose marks',
    desc: 'Every mock ends with score, accuracy, time per question, and a weak-topic study plan.',
    ticks: ['Topic and subtopic accuracy breakdown', 'Time spent vs. ideal pace per question', 'Re-attempt wrong questions in one click'],
    img: 'd-report',
    to: '#/exams',
  },
  {
    id: 'ways',
    label: 'Fastest Methods',
    icon: <Zap size={16} />,
    title: 'Learn every way to solve. Use the fastest.',
    desc: 'Solutions show multiple approaches — formula, shortcut, and option elimination — with the quickest badged.',
    ticks: ['Multiple solving methods per question', 'Fastest way badged with approximate time', 'Simple step-by-step explanations'],
    img: 'd-ways',
    to: 'learn',
  },
  {
    id: 'journeys',
    label: 'Full Exam Journeys',
    icon: <Route size={16} />,
    title: 'Prelims to interview — stage by stage',
    desc: 'Structured preparation for Banking, SSC, Railways, Police, UPSC, JEE, NEET, and GATE.',
    ticks: ['Mocks for every written stage', 'Descriptive writing with AI feedback', 'Interview Q&A, AI mock interview & guides'],
    img: 'd-journey',
    to: 'journeys',
  },
  {
    id: 'custom',
    label: 'Custom & AI Tests',
    icon: <SlidersHorizontal size={16} />,
    title: 'Build a custom test in seconds',
    desc: 'Pick exact subjects, subtopics, difficulty, and timer — or type any prompt in AI Studio.',
    ticks: ['Choose topics & difficulty level', 'Prompt-to-test generator in AI Studio', 'Fresh paper generated every time'],
    img: 'd-custom',
    to: '#/build',
  },
];

const MORE_TOOLS: { icon: ReactNode; title: string; desc: string; to: string }[] = [
  { icon: <Sparkles size={17} />, title: 'Solve My Problem', desc: 'Paste any question and see every way to solve it.', to: 'solve' },
  { icon: <Mic size={17} />, title: 'AI English Tutor', desc: 'Voice & text practice for interviews, GD, and grammar.', to: '#/tutor' },
  { icon: <FilePlus size={17} />, title: 'Create Your Exam', desc: 'Set sections, marking, and import questions via CSV.', to: '#/create' },
  { icon: <Swords size={17} />, title: 'Challenge a Friend', desc: 'Share a WhatsApp link for a head-to-head same-paper match.', to: '#/exams' },
  { icon: <History size={17} />, title: 'Previous Year Papers', desc: 'Official paper links plus fresh pattern-matched mocks.', to: '#/pyq' },
  { icon: <Timer size={17} />, title: 'Exam-Day Interface', desc: 'Sectional locking, instructions & calculator only where allowed.', to: '#/exam/ssc-cgl-t1' },
];

const COMPARE: [string, ReactNode, string][] = [
  ['Full-length mock tests', 'Free', 'Mostly behind a paid pass'],
  ['Fresh paper on every attempt', <Check key="1" size={17} />, 'Usually a fixed set'],
  ['Real exam interface (iON / NTA / OMR / GATE)', <Check key="5" size={17} />, 'One generic screen'],
  ['AI quiz, doubt solver & English tutor', 'Free', 'Often a paid add-on'],
  ['Create your own exam', <Check key="2" size={17} />, 'Rare'],
  ['Challenge a friend, no sign-up', <Check key="3" size={17} />, 'Rare'],
  ['Browse & preview without an account', <Check key="4" size={17} />, 'Sign-up required'],
];

const FAQ: [string, string][] = [
  ['Is it really free?', 'Yes. Every mock, report and AI tool is free. There is no paid plan.'],
  ['Are these official question papers?', 'No. Questions are our own, built in the official pattern. Previous-year papers are linked from official websites.'],
  ['Do I need an account?', 'You can browse the catalog and preview PrepNova as a guest. A free account unlocks full mocks, AI tools, analytics, live peer rank and cloud sync across devices.'],
  ['Where is my data stored?', 'Your attempts are saved on your device and, once you sign in, synced to your free PrepNova account so you can continue anywhere.'],
  ['Does it work on mobile?', 'Yes. It is built mobile-first and can be installed like an app on Android and iPhone.'],
  [
    'Which exams are covered?',
    `${EXAMS.length} exam papers: banking, SSC, railways, UPSC & defence, state PSC, teaching, police, JEE, NEET, all GATE papers, ESE, JE/AE and PSU branch papers, polytechnic & ECET, ICET/LAWCET/EdCET/PGECET, UGC NET, CAT, CLAT, CUET, pharmacy, nursing, agriculture, placements and school boards. Some are marked “Approx.” where the official pattern varies or our bank is still small. Not listed? Build it with AI.`,
  ],
  ['How does the AI work?', 'It uses a free AI service by default. You can add your own OpenAI or Gemini key in Settings.'],
];

export default function Landing({ onGuest, loggedIn }: { onGuest: () => void; loggedIn?: boolean }) {
  const st = stats();
  const [q, setQ] = useState('');
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFeat, setActiveFeat] = useState(0);
  const [install, setInstall] = useState<{ prompt: () => Promise<void> } | null>(null);
  const [installHelp, setInstallHelp] = useState(false);

  const open = (hash: string) => (loggedIn ? (location.hash = hash) : go(hash));

  useReveal();

  useEffect(() => {
    const f = () => setSolid(scrollY > 12);
    f();
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);

  useEffect(() => {
    const f = (e: Event) => {
      e.preventDefault();
      setInstall(e as unknown as { prompt: () => Promise<void> });
    };
    addEventListener('beforeinstallprompt', f);
    return () => removeEventListener('beforeinstallprompt', f);
  }, []);

  const navTo = (id: string) => {
    setMenuOpen(false);
    scrollToId(id);
  };

  const feat = SPOTLIGHT_FEATURES[activeFeat];
  const primaryStart = loggedIn ? (
    <a className="lp-btn lp-btn-primary" href="#/home">
      Go to dashboard <ArrowRight size={17} />
    </a>
  ) : (
    <a
      className="lp-btn lp-btn-primary"
      href="#/register"
      onClick={(e) => {
        e.preventDefault();
        location.hash = '#/gate?next=exams&reason=' + encodeURIComponent('Starting a real-interface mock test');
      }}
    >
      Start a free mock <ArrowRight size={17} />
    </a>
  );

  return (
    <div className="lp">
      <a className="lp-skip" href="#main-content">Skip to main content</a>
      <header aria-label="Site header" className={'lp-nav' + (solid ? ' solid' : '')}>
        <div className="lp-nav-in">
          <a className="lp-brand" href="#/">
            <span className="brand-mark">
              <GraduationCap size={18} color="#fff" />
            </span>
            {APP_NAME}
          </a>

          <nav className="lp-links" aria-label="Primary navigation">
            <button type="button" onClick={() => navTo('exams')}>Exams</button>
            <button type="button" onClick={() => navTo('interfaces')}>Interfaces</button>
            <button type="button" onClick={() => navTo('features')}>Features</button>
            <button type="button" onClick={() => navTo('pricing')}>Pricing</button>
            <a className="lp-blog-link" href="./blog/">Blog</a>
          </nav>

          <div className="lp-nav-right">
            {loggedIn ? (
              <a className="lp-btn lp-btn-sm lp-btn-primary" href="#/home">
                Dashboard
              </a>
            ) : (
              <>
                <a className="lp-login" href="#/login">
                  Log in
                </a>
                <a className="lp-btn lp-btn-sm lp-btn-primary" href="#/register">
                  Sign up free
                </a>
              </>
            )}
            <button
              type="button"
              className="lp-menu-btn"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lp-drawer" role="navigation" aria-label="Mobile navigation">
            <button type="button" onClick={() => navTo('exams')}>Exams</button>
            <button type="button" onClick={() => navTo('interfaces')}>Real interfaces</button>
            <button type="button" onClick={() => navTo('features')}>Features</button>
            <button type="button" onClick={() => navTo('pricing')}>Pricing</button>
            <button type="button" onClick={() => navTo('faq')}>FAQ</button>
            <button type="button" onClick={() => navTo('about')}>About</button>
            <a href="./blog/" onClick={() => setMenuOpen(false)}>Blog / Guides</a>
            {!loggedIn && (
              <div className="lp-drawer-auth">
                <a className="lp-btn lp-btn-outline" href="#/login">Log in</a>
                <a className="lp-btn lp-btn-primary" href="#/register">Sign up free</a>
              </div>
            )}
          </div>
        )}
      </header>

      <main id="main-content">
        {/* HERO */}
        <section className="lp-hero" aria-labelledby="hero-h">
          <div className="lp-wrap lp-hero-in">
            <div className="lp-hero-copy">
              <div className="lp-badge-pill">
                <span className="lp-badge-dot" aria-hidden="true" />
                100% Free forever · Real TCS iON, NTA, OMR & GATE screens
              </div>

              <h1 id="hero-h">
                Practise on the <span className="lp-hl">exact screen</span> you&apos;ll write your exam on.
              </h1>

              <p className="lp-sub">
                Full-length mocks for {EXAMS.length}+ Indian exams, detailed score reports, and AI doubt solving — all free. Preview as a guest, or sign up free to unlock full mocks, AI tools, and sync across devices.
              </p>

              <form
                className="lp-hero-search"
                onSubmit={(e) => {
                  e.preventDefault();
                  open('#/exams?q=' + encodeURIComponent(q.trim()));
                }}
              >
                <Search size={18} className="lp-search-ic" aria-hidden="true" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search exam — AP Police Constable, IBPS PO, SSC CGL, GATE…"
                  aria-label="Search for an exam"
                />
                <button type="submit" className="lp-btn lp-btn-primary lp-search-btn">
                  Find exam
                </button>
              </form>

              <div className="lp-ctas">
                {primaryStart}
                {!loggedIn ? (
                  <button type="button" className="lp-btn lp-btn-outline" onClick={onGuest}>
                    <Play size={15} /> Explore as guest
                  </button>
                ) : (
                  <a className="lp-btn lp-btn-outline" href="#/exams">
                    Browse all exams
                  </a>
                )}
              </div>

              <div className="lp-chips" aria-label="Popular categories">
                {['Police Constable', 'Banking', 'SSC', 'Railways', 'UPSC & Defence', 'GATE', 'NEET'].map((c) => (
                  <button key={c} type="button" onClick={() => open('#/exams?q=' + encodeURIComponent(c))}>
                    {c}
                  </button>
                ))}
              </div>

              <div className="lp-trust">
                <span>
                  <Check size={15} /> Full mocks &amp; reports free
                </span>
                <span>
                  <Check size={15} /> AI tutor &amp; doubt solver free
                </span>
                <span>
                  <ShieldCheck size={15} /> ₹0 forever · Free signup unlocks full access
                </span>
              </div>
            </div>

            <HeroSwitcher open={open} />
          </div>
        </section>

        {/* AP POLICE CONSTABLE 2026 SPOTLIGHT — MOVED CLEANLY BELOW HERO */}
        <section className="lp-ap-sec" aria-label="AP Police Constable 2026 exams">
          <div className="lp-wrap">
            <div className="lp-apspot">
              <div className="lp-apspot-media">
                <img
                  src="./ap-police-banner.webp"
                  alt="AP Police Constable 2026 aspirants beside the Indian flag and mock-test dashboard"
                  width={1280}
                  height={720}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="lp-apspot-body">
                <div className="lp-apspot-top">
                  <span className="lp-apspot-live">
                    <i aria-hidden="true" />
                    AP Police Constable 2026 · Recruitment live
                  </span>
                  <span className="lp-apspot-date">Prelims: 28 Feb 2027</span>
                </div>
                <h2>
                  <Shield size={19} className="lp-apspot-shield" aria-hidden="true" />
                  AP Police Constable (APSLPRB) Mock Test
                </h2>
                <p>
                  200 questions · 200 marks · 3 hours · OMR sheet · no negative marking · includes Andhra Pradesh GK &amp; Telugu bilingual toggle.
                </p>
                <div className="lp-apspot-cta">
                  <a
                    className="lp-btn lp-btn-primary"
                    href={
                      loggedIn
                        ? '#/exam/ap-police-constable-pre'
                        : '#/gate?next=exam%2Fap-police-constable-pre&reason=' + encodeURIComponent('AP Police Constable mock test')
                    }
                  >
                    Start free AP Constable mock <ArrowRight size={16} />
                  </a>
                  <a
                    className="lp-link"
                    href={
                      loggedIn
                        ? '#/pyq?exam=ap-police-constable'
                        : '#/gate?next=pyq%3Fexam%3Dap-police-constable&reason=' +
                          encodeURIComponent('AP Police Constable pattern, cut-offs & syllabus')
                    }
                  >
                    Pattern, syllabus &amp; cut-offs <ArrowRight size={14} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10-MIN QUICK QUIZZES */}
        <section className="lp-quick" aria-labelledby="lp-quick-h" data-landing-quick>
          <div className="lp-wrap">
            <div className="lp-quick-head">
              <div>
                <span className="lp-eyebrow">Quick practice</span>
                <h2 id="lp-quick-h">10-Min Quick Quizzes</h2>
                <p>Short on time? Take a 15-question sprint — fresh questions every time, instant score &amp; solutions.</p>
              </div>
            </div>
            <div className="lp-quick-row">
              {SPRINTS.map((s) => (
                <a
                  key={s.id}
                  className="lp-quick-chip"
                  data-sprint={s.id}
                  href={
                    loggedIn || isSignedIn()
                      ? '#/quick/' + s.id
                      : '#/gate?next=' + encodeURIComponent('quick/' + s.id) + '&reason=' + encodeURIComponent('Starting the ' + s.title)
                  }
                >
                  <span className="lp-quick-dot" style={{ background: s.color }}>
                    <Icon name={s.icon} size={14} color="#fff" />
                  </span>
                  <span className="lp-quick-info">
                    <b>{s.short}</b>
                    <small>
                      15 Qs · 10 min{s.telugu ? ' · తెలుగు' : ''}
                    </small>
                  </span>
                  <Play size={14} className="lp-quick-play" />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* COMPLETE EXAM CATALOG */}
        <CatalogExplorer open={open} />

        {/* REAL EXAM INTERFACES */}
        <HallSection open={open} />

        {/* PLATFORM NUMBERS */}
        <section className="lp-band rv" aria-label="Platform coverage">
          <div className="lp-wrap lp-band-in">
            {[
              [EXAMS.length, '+', 'Exams'],
              [st.topics, '', 'Topics'],
              [st.subs, '', 'Subtopics'],
              [st.generators, '', 'Question generators'],
              [st.curated, '', 'Hand-checked questions'],
            ].map(([v, s, l]) => (
              <div key={l as string} className="lp-stat">
                <div className="lp-num">
                  <Count to={v as number} suffix={s as string} />
                </div>
                <div className="lp-numl">{l}</div>
              </div>
            ))}
          </div>
        </section>

        {/* AI LEARNING ENGINE */}
        <AiBento open={open} />

        {/* HOW IT WORKS */}
        <section className="lp-sec lp-sec-alt">
          <div className="lp-wrap">
            <div className="lp-head rv">
              <span className="lp-eyebrow">How it works</span>
              <h2>Three steps to a better score</h2>
            </div>
            <div className="lp-steps">
              {[
                ['Pick an exam', 'Search any of the 190+ Indian exams or choose a category.'],
                ['Take a real mock', 'Timed, sectional, on the exact TCS iON, NTA, OMR or GATE screen.'],
                ['Fix weak spots', 'Review topic accuracy, fastest methods, and AI-guided practice.'],
              ].map(([t, d], i) => (
                <div key={t} className="lp-step rv" style={{ transitionDelay: `${i * 70}ms` }}>
                  <span className="lp-step-n">0{i + 1}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES — CLEAN INTERACTIVE SPOTLIGHT + COMPACT TOOL GRID */}
        <section className="lp-sec" id="features" aria-labelledby="feat-h">
          <div className="lp-wrap">
            <div className="lp-head rv">
              <span className="lp-eyebrow">Features</span>
              <h2 id="feat-h">Everything you need in one place</h2>
              <p>Reports, fastest solving methods, full exam journeys, custom tests, and AI tools.</p>
            </div>

            <div className="lp-ftabs" role="tablist" aria-label="Core features">
              {SPOTLIGHT_FEATURES.map((f, idx) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={activeFeat === idx}
                  className={activeFeat === idx ? 'on' : ''}
                  onClick={() => setActiveFeat(idx)}
                >
                  {f.icon}
                  <span>{f.label}</span>
                </button>
              ))}
            </div>

            <div className="lp-fpanel rv">
              <div className="lp-fpanel-txt">
                <h3>{feat.title}</h3>
                <p>{feat.desc}</p>
                <ul>
                  {feat.ticks.map((t) => (
                    <li key={t}>
                      <Check size={15} />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
                <button type="button" className="lp-btn lp-btn-primary" onClick={() => open(feat.to)}>
                  Try {feat.label} <ArrowRight size={16} />
                </button>
              </div>
              <div className="lp-fpanel-img">
                <Browser src={IMG(feat.img)} alt={feat.label + ' screenshot'} />
              </div>
            </div>

            <div className="lp-tools-grid">
              {MORE_TOOLS.map((tool) => (
                <button key={tool.title} type="button" className="lp-tool-card rv" onClick={() => open(tool.to)}>
                  <span className="lp-tool-ic">{tool.icon}</span>
                  <h4>{tool.title}</h4>
                  <p>{tool.desc}</p>
                  <span className="lp-tool-go">
                    Open <ArrowRight size={13} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* WHY FREE & COMPARISON */}
        <section className="lp-sec lp-sec-alt" id="why" aria-labelledby="why-h">
          <div className="lp-wrap">
            <div className="lp-head rv">
              <span className="lp-eyebrow">Why PrepNova</span>
              <h2 id="why-h">More for free</h2>
              <p>General comparison with common paid test-series models.</p>
            </div>
            <div className="lp-compare rv">
              <table>
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th className="us">{APP_NAME}</th>
                    <th>Typical paid apps</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARE.map(([k, a, b]) => (
                    <tr key={k}>
                      <td>{k}</td>
                      <td className="us">{a}</td>
                      <td className="them">
                        {b === 'Rare' ? (
                          <span className="lp-rare">
                            <X size={15} /> Rare
                          </span>
                        ) : (
                          b
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* PRICING */}
        <section className="lp-sec" id="pricing" aria-labelledby="pricing-h">
          <div className="lp-wrap">
            <div className="lp-head rv">
              <span className="lp-eyebrow">Plans &amp; Pricing</span>
              <h2 id="pricing-h">Simple pricing in Indian Rupees (INR)</h2>
              <p>All prices are in ₹ (INR). No hidden charges or locked mocks.</p>
            </div>
            <div className="lp-price rv">
              <div className="lp-price-left">
                <span className="lp-price-tag">Free Plan · Full access</span>
                <div className="lp-price-big">
                  ₹0 <small>forever</small>
                </div>
                <p>No trial. No card. No locked mocks.</p>
              </div>
              <ul className="lp-price-list">
                {['All mocks & detailed reports', 'AI Studio, doubt solver & English tutor', 'Create & share your own exams', 'Challenge friends head-to-head'].map(
                  (t) => (
                    <li key={t}>
                      <Check size={16} />
                      <span>{t}</span>
                    </li>
                  ),
                )}
              </ul>
              <div className="lp-price-cta">{primaryStart}</div>
            </div>
          </div>
        </section>

        {/* INSTALL PWA */}
        <section className="lp-sec lp-sec-alt">
          <div className="lp-wrap">
            <div className="lp-app rv">
              <div className="lp-app-txt">
                <span className="lp-eyebrow">Install the app</span>
                <h2>Your exam prep, on your home screen</h2>
                <p>Built for Android &amp; iPhone browsers — install directly with zero app-store bloat.</p>
                <ul>
                  {[
                    [<Zap key="a" size={16} />, 'Opens instantly like a native app'],
                    [<WifiOff key="b" size={16} />, 'Loads smoothly even on weak mobile data'],
                    [<Download key="c" size={16} />, 'Tiny download, always up to date'],
                  ].map(([ic, t]) => (
                    <li key={t as string}>
                      <span>{ic}</span>
                      {t}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="lp-btn lp-btn-primary"
                  onClick={async () => {
                    if (install) {
                      await install.prompt();
                      setInstall(null);
                    } else {
                      setInstallHelp((v) => !v);
                    }
                  }}
                >
                  <Download size={16} /> Install app
                </button>
                {installHelp && (
                  <p className="lp-fine left">
                    On Android Chrome: menu ⋮ → <b>Install app</b>. On iPhone Safari: Share → <b>Add to Home Screen</b>.
                  </p>
                )}
              </div>
              <div className="lp-app-art">
                <Phone src={IMG('m-report')} alt="PrepNova report on a phone" className="back" />
                <Phone src={IMG('m-dashboard')} alt="PrepNova dashboard on a phone" />
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT THE CREATOR */}
        <section className="lp-sec" id="about" aria-labelledby="about-h">
          <div className="lp-wrap">
            <div className="lp-creator rv">
              <div className="lp-creator-photo">
                <CreatorAvatar size={180} />
              </div>
              <div className="lp-creator-txt">
                <span className="lp-eyebrow">About the creator</span>
                <h2 id="about-h">{CREATOR.name}</h2>
                <div className="lp-creator-role">Full-stack &amp; AI engineer · Hyderabad</div>
                <p>
                  Building products with Node.js, TypeScript, React, Next.js, NestJS, AWS and LangChain. B.Tech, IIIT (2022). Built {APP_NAME} so every student across India can practise on real exam screens for free.
                </p>
                <div className="lp-skills">
                  {['Node.js', 'TypeScript', 'React', 'NestJS', 'AWS', 'LangGraph · RAG'].map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
                <div className="lp-creator-cta">
                  <a className="lp-btn lp-btn-primary" href="#/contact">
                    <UserRound size={16} /> About &amp; contact
                  </a>
                  <a className="lp-btn lp-btn-outline" href={CREATOR.linkedin} target="_blank" rel="noopener">
                    LinkedIn
                  </a>
                  <a className="lp-btn lp-btn-outline" href={CREATOR.github} target="_blank" rel="noopener">
                    GitHub
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-sec lp-sec-alt" id="faq" aria-labelledby="faq-h">
          <div className="lp-wrap">
            <div className="lp-head rv">
              <span className="lp-eyebrow">FAQ</span>
              <h2 id="faq-h">Questions, answered</h2>
            </div>
            <div className="lp-faq">
              {FAQ.map(([qq, a]) => (
                <details key={qq} className="rv">
                  <summary>
                    <span>{qq}</span>
                    <ChevronDown size={18} />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="lp-final rv">
          <div className="lp-wrap lp-final-in">
            <h2>Your next mock is one tap away.</h2>
            <p>Start practising on the real exam interface — 100% free, no card required.</p>
            <div className="lp-ctas center">
              {loggedIn ? (
                <a className="lp-btn lp-btn-white" href="#/home">
                  Go to dashboard <ArrowRight size={17} />
                </a>
              ) : (
                <a className="lp-btn lp-btn-white" href="#/register">
                  Start free <ArrowRight size={17} />
                </a>
              )}
              {!loggedIn && (
                <button type="button" className="lp-btn lp-btn-dark-outline" onClick={onGuest}>
                  Explore as guest
                </button>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-foot">
        <div className="lp-wrap lp-foot-in">
          <div className="lp-foot-brand">
            <a className="lp-brand light" href="#/">
              <span className="brand-mark">
                <GraduationCap size={18} color="#fff" />
              </span>
              {APP_NAME}
            </a>
            <p>Free mock tests, reports and AI help for Indian exams.</p>
            <p className="lp-fine left">
              <ShieldCheck size={13} /> Independent practice platform. Not affiliated with any exam body.
            </p>
          </div>

          <div>
            <h4>Exams</h4>
            {['Banking', 'SSC', 'Railways', 'UPSC & Defence', 'Engineering Entrance', 'Medical Entrance'].map((c) => (
              <button key={c} type="button" onClick={() => open('#/exams?cat=' + encodeURIComponent(c))}>
                {c}
              </button>
            ))}
          </div>

          <div>
            <h4>Features</h4>
            {[
              ['Custom test', '#/build'],
              ['AI Studio', '#/ai'],
              ['English tutor', '#/tutor'],
              ['Create your exam', '#/create'],
              ['Challenges', '#/challenges'],
            ].map(([l, h]) => (
              <button key={l} type="button" onClick={() => open(h)}>
                {l}
              </button>
            ))}
          </div>

          <div>
            <h4>Company &amp; Legal</h4>
            <a href="#/contact">About &amp; contact</a>
            <a href="./blog/">Blog / Guides</a>
            <a href="./about.html">About &amp; Team</a>
            <a href="./contact.html">Contact Us</a>
            <a href="./privacy.html">Privacy Policy</a>
            <a href="./terms.html">Terms &amp; Conditions</a>
            <a href="./refund.html">Cancellation &amp; Refund Policy</a>
            <a href="./shipping.html">Shipping &amp; Delivery Policy</a>
            <a href={'mailto:' + CREATOR.email}>
              <Mail size={13} /> Email
            </a>
            <a href={CREATOR.github} target="_blank" rel="noopener">
              GitHub
            </a>
            <a href="./classic.html">Classic RRB Clerk mock</a>
          </div>
        </div>

        <div className="lp-foot-bot">
          © {new Date().getFullYear()} {APP_NAME} ·{' '}
          <a className="lp-op-badge" href="./about.html">
            Operated by Harsha Vardhan Ramisetty &amp; Team
          </a>{' '}
          · Hyderabad, India
        </div>
      </footer>
    </div>
  );
}

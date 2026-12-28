import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  GraduationCap,
  ArrowRight,
  Shield,
  Search,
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
  ChevronLeft,
  ChevronRight,
  Download,
  Mail,
  UserRound,
  WifiOff,
  Play,
  Route,
  Menu,
  Camera,
  Layers,
  Languages,
} from 'lucide-react';
import { APP_NAME } from '../ctx';
import { stats } from '../bank';
import { EXAMS } from '../exams';
import { Icon } from '../ui/kit';
import { CREATOR, CreatorAvatar } from './Creator';
import { HeroSwitcher, HallSection, CatalogExplorer } from './LandingShowcase';
import '../landing.css';
import { SPRINTS } from '../quickquiz';
import { isSignedIn } from '../ui/Gate';
import { recordVisit } from '../recent';
import QuestionOfTheDay from '../ui/QuestionOfTheDay';
import ExamCountdown from '../ui/ExamCountdown';
import ContinueCard from '../ui/ContinueCard';
import ShortcutFinder from '../ui/ShortcutFinder';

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
    desc: 'Every mock ends with score, accuracy, time per question, estimated cut-off band, and a weak-topic study plan.',
    ticks: ['Topic and subtopic accuracy breakdown', 'Time spent vs. ideal pace per question', 'Re-attempt wrong questions in one click'],
    img: 'd-report',
    to: '#/analytics',
  },
  {
    id: 'methods',
    label: 'Fastest Methods',
    icon: <Zap size={16} />,
    title: 'See the quickest way to solve every question',
    desc: 'Compare textbook steps against exam shortcuts side by side, with the fastest method marked.',
    ticks: ['Multiple approaches per quant & reasoning problem', 'Built for 30-second exam-hall speed', 'Step-by-step explanations in plain language'],
    img: 'd-learn',
    to: '#/learn',
  },
  {
    id: 'journeys',
    label: 'Exam Journeys',
    icon: <Route size={16} />,
    title: 'Every stage from Prelims to Interview',
    desc: 'Follow a structured path for Banking, SSC, Railways, Police, UPSC, GATE, and NEET.',
    ticks: ['Prelims → Mains → Descriptive → Interview', 'Previous-year trends and cut-offs built in', 'Tracks mastery across every subject'],
    img: 'd-journey',
    to: '#/journeys',
  },
  {
    id: 'ai',
    label: 'AI Study Tools',
    icon: <Sparkles size={16} />,
    title: 'Turn any notes or doubt into practice',
    desc: 'Upload a PDF, paste a syllabus, or snap a question — generate a quiz or get instant step-by-step help.',
    ticks: ['Photo & text doubt solver in English, తెలుగు & हिन्दी', 'Auto-generated quizzes from your own notes', 'AI Mistake Coach spots recurring error patterns'],
    img: 'd-ai',
    to: '#/ai',
  },
];

const MORE_TOOLS: { icon: ReactNode; title: string; desc: string; to: string; langs?: boolean }[] = [
  { icon: <Camera size={18} />, title: 'Photo Doubt Solver', desc: 'Snap or paste any question for step-by-step methods in English, తెలుగు & हिन्दी.', to: '#/doubt', langs: true },
  { icon: <Mic size={18} />, title: 'AI English Tutor', desc: 'Speak with an AI coach for interview & GD fluency.', to: '#/tutor' },
  { icon: <Layers size={18} />, title: 'Smart Flashcards', desc: 'Wrong answers turn into spaced-repetition revision cards.', to: '#/flashcards' },
  { icon: <SlidersHorizontal size={18} />, title: 'Custom Test Builder', desc: 'Pick topics, count, difficulty & negative marking.', to: '#/build' },
  { icon: <History size={18} />, title: 'PYQ Archive', desc: 'Topic-wise past papers with cut-off trends.', to: '#/pyq' },
  { icon: <Swords size={18} />, title: 'Peer Challenges', desc: 'Compete head-to-head on the exact same paper.', to: '#/challenges' },
  { icon: <FilePlus size={18} />, title: 'Create Your Exam', desc: 'Upload a PDF or paste questions to share a mock.', to: '#/create' },
];

const COMPARE: [string, ReactNode, string][] = [
  ['Full-length real-interface mocks', <b key="a">₹0 forever</b>, '₹399–₹2,999 / yr'],
  ['Fresh non-repeating papers', <Check key="b" size={16} />, 'Fixed sets'],
  ['TCS iON, NTA, OMR & GATE screens', <Check key="c" size={16} />, 'Generic UI'],
  ['Fastest-method solutions', <Check key="d" size={16} />, 'Single method'],
  ['AI doubt solver & English tutor', <Check key="e" size={16} />, 'Paid add-on'],
  ['Create & share custom exams', <Check key="f" size={16} />, 'Rare'],
];

const FAQ: [string, string][] = [
  ['Is PrepNova really free?', 'Yes — ₹0 forever. Every mock, detailed report, AI doubt solver, and English tutor is included with no card required and no locked tests.'],
  ['Do I need an account to try it?', 'You can answer the Question of the Day, set your exam countdown, and browse as a guest immediately. Your first full mock test is free, with no sign-up. Creating a free account unlocks more mocks, AI tools, and sync across devices.'],
  ['Will I get the same questions again?', 'No. PrepNova tracks seen questions per account and generates fresh papers each time, while keeping a Re-Attempt Wrong Questions notebook for revision.'],
  ['Does it work on mobile phones?', 'Yes. Every screen — mocks, OMR sheet, reports, and quick quizzes — works on Android and iPhone browsers and can be installed to your home screen.'],
  ['Which exams are included?', '191+ Indian exams across AP Police Constable, Banking (IBPS, SBI, RBI), SSC, Railways, UPSC, Defence, State PSC, GATE, JEE, NEET, and MBA.'],
  ['Are you affiliated with IBPS, SSC, NTA, or APSLPRB?', 'No. PrepNova is an independent practice platform that simulates real exam interfaces to help aspirants prepare.'],
];


const BANNERS: { img: string; alt: string; kicker: string; title: string; cta: string; tone: string; act: 'guest' | 'state' | 'daily' | 'lang' }[] = [
  {
    img: 'free-mock',
    alt: 'Student answering a free mock test on a tablet',
    kicker: 'No sign-up needed',
    title: 'Your first full mock test is free',
    cta: 'Start free mock',
    tone: 'indigo',
    act: 'guest',
  },
  {
    img: 'police-state',
    alt: 'Aspirant training outdoors for police and state exams',
    kicker: 'AP, Telangana & every state',
    title: 'Pick your state, see its exams first',
    cta: 'Choose your state',
    tone: 'violet',
    act: 'state',
  },
  {
    img: 'languages',
    alt: 'Student learning with headphones and a tablet',
    kicker: 'తెలుగు · हिन्दी · English',
    title: 'Practise in Telugu and Hindi',
    cta: 'Try in your language',
    tone: 'teal',
    act: 'lang',
  },
  {
    img: 'ssc',
    alt: 'Two students revising together for a government exam',
    kicker: 'A few minutes a day',
    title: 'Daily practice: question of the day',
    cta: "Solve today's question",
    tone: 'amber',
    act: 'daily',
  },
];

function BannerCarousel({ loggedIn, open }: { loggedIn: boolean; open: (hash: string) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = BANNERS.length;

  const goTo = (i: number, smooth = true) => {
    const el = track.current;
    if (!el) return;
    const k = (i + n) % n;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: k * el.clientWidth, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  };

  useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => {
      const el = track.current;
      if (!el || document.hidden) return;
      const cur = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
      goTo(cur + 1);
    }, 5500);
    return () => clearInterval(t);
  }, [paused]);

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    setIdx(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
  };

  const act = (a: (typeof BANNERS)[number]['act']) => {
    if (a === 'daily') return scrollToId('daily');
    if (a === 'lang') return open('#/exam/ssc-cgl-t1'); // SSC CGL Tier 1 offers Telugu and Hindi medium practice
    if (a === 'state') {
      scrollToId('exams');
      setTimeout(() => document.getElementById('state-pick-landing')?.focus({ preventScroll: true }), 600);
      return;
    }
    if (loggedIn) location.hash = '#/exams';
    else go('#/exams');
    void open;
  };

  return (
    <section
      className="lp-banners"
      aria-roledescription="carousel"
      aria-label="PrepNova highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
    >
      <div className="lp-wrap">
        <div className="lp-bn-shell">
          <div className="lp-bn-track" ref={track} onScroll={onScroll}>
            {BANNERS.map((b, i) => (
              <article
                key={b.title}
                className={'lp-bn lp-bn-' + b.tone}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}`}
                aria-hidden={idx !== i}
              >
                <div className="lp-bn-copy">
                  <span className="lp-bn-kicker">{b.kicker}</span>
                  <h2>{b.title}</h2>
                  <button type="button" className="lp-btn lp-bn-btn" onClick={() => act(b.act)} tabIndex={idx === i ? 0 : -1}>
                    {b.cta} <ArrowRight size={16} />
                  </button>
                </div>
                <div className="lp-bn-media">
                  <img src={`./img/landing/${b.img}.webp`} alt={b.alt} width={800} height={600} loading="lazy" decoding="async" />
                </div>
              </article>
            ))}
          </div>
          <button type="button" className="lp-bn-nav prev" aria-label="Previous banner" onClick={() => goTo(idx - 1)}>
            <ChevronLeft size={20} />
          </button>
          <button type="button" className="lp-bn-nav next" aria-label="Next banner" onClick={() => goTo(idx + 1)}>
            <ChevronRight size={20} />
          </button>
          <div className="lp-bn-dots" role="tablist" aria-label="Choose banner">
            {BANNERS.map((b, i) => (
              <button
                key={b.title}
                type="button"
                role="tab"
                aria-selected={idx === i}
                aria-label={`Banner ${i + 1}: ${b.title}`}
                className={idx === i ? 'on' : ''}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}


const CATEGORY_CARDS: { img: string; alt: string; title: string; sub: string; cat?: string; scroll?: string; href?: string }[] = [
  { img: 'banking', alt: 'Student preparing for banking exams with a laptop and calculator', title: 'Banking', sub: 'IBPS · SBI · RBI · Insurance', cat: 'Banking' },
  { img: 'ssc', alt: 'Two students revising together for SSC exams', title: 'SSC', sub: 'CGL · CHSL · MTS · GD', cat: 'SSC' },
  { img: 'railways', alt: 'Student revising on a railway platform beside a train', title: 'Railways', sub: 'RRB NTPC · Group D · ALP', cat: 'Railways' },
  { img: 'police-state', alt: 'Aspirant training for police and state government exams', title: 'Police & State exams', sub: 'Constable · SI · State PSC', cat: 'Police' },
  { img: 'languages', alt: 'Student practising with headphones in Telugu and Hindi', title: 'Telugu & Hindi', sub: 'Practise in your language', href: '#/exam/ssc-cgl-t1' },
];

function CategoryCards({ open }: { open: (hash: string) => void }) {
  return (
    <section className="lp-cats" aria-labelledby="lp-cats-h">
      <div className="lp-wrap">
        <div className="lp-head rv">
          <span className="lp-eyebrow">Browse by exam</span>
          <h2 id="lp-cats-h">Pick your exam family</h2>
        </div>
        <div className="lp-cats-grid">
          {CATEGORY_CARDS.map((c, k) => (
            <button
              key={c.title}
              type="button"
              className="lp-catcard rv"
              style={{ transitionDelay: k * 60 + 'ms' }}
              onClick={() => {
                if (c.scroll) return scrollToId(c.scroll);
                if (c.href) {
                  recordVisit(c.title, c.href, 'Practice in your language');
                  return open(c.href);
                }
                recordVisit(c.title + ' exams', '#/exams?cat=' + encodeURIComponent(c.cat!), 'Exam category');
                open('#/exams?cat=' + encodeURIComponent(c.cat!));
              }}
            >
              <span className="lp-catcard-img">
                <img src={`./img/landing/${c.img}.webp`} alt={c.alt} width={800} height={600} loading="lazy" decoding="async" />
              </span>
              <span className="lp-catcard-body">
                <b>{c.title}</b>
                <small>{c.sub}</small>
                <span className="lp-catcard-go" aria-hidden="true">
                  <ArrowRight size={15} />
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Landing({ loggedIn = false, onGuest }: { loggedIn?: boolean; onGuest: () => void }) {
  useReveal();
  const st = stats();
  const [q, setQ] = useState('');
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFeat, setActiveFeat] = useState(0);
  const [dailyTick, setDailyTick] = useState(0);
  const [install, setInstall] = useState<{ prompt: () => Promise<void> } | null>(null);
  const [installHelp, setInstallHelp] = useState(false);

  const open = (hash: string) => (loggedIn ? (location.hash = hash) : go(hash));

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
        go('#/exams'); // browse the catalog as a guest and take one free mock without signing up
      }}
    >
      Start a mock <ArrowRight size={17} />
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
            <button type="button" onClick={() => navTo('shortcuts')}>Shortcuts</button>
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
                  Sign up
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
            <button type="button" onClick={() => navTo('shortcuts')}>Shortcut Finder</button>
            <button type="button" onClick={() => navTo('daily')}>Question of the Day</button>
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
                <a className="lp-btn lp-btn-primary" href="#/register">Sign up</a>
              </div>
            )}
          </div>
        )}
      </header>

      <main id="main-content">
        {/* HERO — ONE PRIMARY ACTION (SEARCH) + LIGHT SECONDARY LINKS */}
        <section className="lp-hero" aria-labelledby="hero-h">
          <div className="lp-wrap lp-hero-in">
            <div className="lp-hero-copy">
              <div className="lp-badge-pill">
                <span className="lp-badge-dot" aria-hidden="true" />
                Free forever · Shortcut finder + 191+ exams
              </div>

              <h1 id="hero-h">
                The <span className="lp-hl">shortcut finder</span> for any problem — on real exam screens.
              </h1>

              <figure className="lp-hero-art lp-hero-art-m">
                <img
                  src="./img/landing/hero.webp"
                  alt="Indian student preparing for a government exam with a laptop, phone and notebooks"
                  width={960}
                  height={720}
                  loading="eager"
                  decoding="async"
                />
              </figure>

              <p className="lp-sub">
                Fastest methods for any problem, plus full mocks for {EXAMS.length}+ Indian exams on real exam screens.
              </p>

              <form
                className="lp-hero-search"
                onSubmit={(e) => {
                  e.preventDefault();
                  const term = q.trim();
                  if (term) recordVisit(`Search: ${term}`, '#/exams?q=' + encodeURIComponent(term), 'Exam search');
                  open('#/exams?q=' + encodeURIComponent(term));
                }}
              >
                <Search size={18} className="lp-search-ic" aria-hidden="true" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search your exam"
                  aria-label="Search your exam"
                />
                <button type="submit" className="lp-btn lp-btn-primary lp-search-btn">
                  Find exam
                </button>
              </form>

              <div className="lp-hero-links">
                {loggedIn ? (
                  <>
                    <a className="lp-sec-link primary" href="#/home">
                      Go to dashboard <ArrowRight size={15} />
                    </a>
                    <span className="lp-dot-sep" aria-hidden="true">·</span>
                    <a className="lp-sec-link" href="#/exams">
                      Browse all exams
                    </a>
                  </>
                ) : (
                  <>
                    <a
                      className="lp-sec-link primary"
                      href="#/register"
                      onClick={(e) => {
                        e.preventDefault();
                        go('#/exams');
                      }}
                    >
                      Start a mock <ArrowRight size={15} />
                    </a>
                    <span className="lp-dot-sep" aria-hidden="true">·</span>
                    <button type="button" className="lp-sec-link" onClick={onGuest}>
                      <Play size={14} /> Explore as guest
                    </button>
                  </>
                )}
              </div>

              <div className="lp-chips" aria-label="Popular categories">
                {['Police Constable', 'Banking', 'SSC', 'Railways', 'UPSC & Defence', 'GATE', 'NEET'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      recordVisit(c + ' exams', '#/exams?q=' + encodeURIComponent(c), 'Exam category');
                      open('#/exams?q=' + encodeURIComponent(c));
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <p className="lp-trust-line">
                <ShieldCheck size={15} aria-hidden="true" />
                <span>₹0 forever · No card required · Mocks, reports &amp; AI included</span>
              </p>
            </div>

            <div className="lp-hero-side">
              <figure className="lp-hero-art lp-hero-art-d">
                <img
                  src="./img/landing/hero.webp"
                  alt="Indian student preparing for a government exam with a laptop, phone and notebooks"
                  width={960}
                  height={720}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
              <div className="lp-hero-preview">
                <HeroSwitcher open={open} />
              </div>
            </div>
          </div>
        </section>

        {/* HIGHLIGHT BANNERS */}
        <BannerCarousel loggedIn={loggedIn} open={open} />

        {/* EXAM CATEGORY IMAGE CARDS */}
        <CategoryCards open={open} />

        {/* CONTINUE WHERE YOU LEFT OFF (RETURNING VISITORS) */}
        <div className="lp-wrap">
          <ContinueCard variant="landing" tick={dailyTick} onOpen={open} />
        </div>


        {/* SHORTCUT FINDER — CORE POSITIONING, FREE WITHOUT SIGN-UP */}
        <section className="lp-sf-sec" id="shortcuts" aria-label="Shortcut Finder">
          <div className="lp-wrap">
            <ShortcutFinder
              variant="landing"
              onAskAI={(query) => {
                const h = '#/doubt' + (query ? '?q=' + encodeURIComponent(query) : '');
                if (query) recordVisit('AI Doubt: ' + query.slice(0, 32), h, 'Shortcut Finder');
                open(h);
              }}
            />
          </div>
        </section>

        {/* DAILY PRACTICE: QUESTION OF THE DAY + EXAM COUNTDOWN */}
        <section className="lp-daily-sec" id="daily" aria-labelledby="daily-h">
          <div className="lp-wrap">
            <div className="lp-daily-head">
              <div>
                <span className="lp-eyebrow">Try right now · No sign-up</span>
                <h2 id="daily-h">Test yourself in 30 seconds &amp; plan your exam</h2>
              </div>
              <p>One question a day, with instant explanation.</p>
            </div>
            <div className="lp-daily-grid">
              <QuestionOfTheDay
                variant="landing"
                onSolved={() => setDailyTick((t) => t + 1)}
                onOpenSprint={(sid) => {
                  const sp = SPRINTS.find((s) => s.id === sid);
                  if (sp) recordVisit(sp.title, '#/quick/' + sp.id, '10-Min Quick Quiz');
                  if (loggedIn || isSignedIn()) open('#/quick/' + sid);
                  else location.hash = '#/gate?next=' + encodeURIComponent('quick/' + sid) + '&reason=' + encodeURIComponent('Starting a 10-minute quick quiz');
                }}
              />
              <ExamCountdown
                variant="landing"
                tick={dailyTick}
                onSaved={() => setDailyTick((t) => t + 1)}
                onStartExam={(examId, examName) => {
                  const h = examId ? '#/exam/' + examId : '#/exams?q=' + encodeURIComponent(examName);
                  recordVisit(examName, h, 'Target exam');
                  open(h);
                }}
              />
            </div>
          </div>
        </section>

        {/* AP POLICE CONSTABLE 2026 SPOTLIGHT */}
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
                      '#/exam/ap-police-constable-pre'
                    }
                    onClick={(e) => { recordVisit('AP Police Constable (APSLPRB)', '#/exam/ap-police-constable-pre', '200 Qs · OMR Sheet'); if (!loggedIn) { e.preventDefault(); go('#/exam/ap-police-constable-pre'); } }}
                  >
                    Start AP Constable mock <ArrowRight size={16} />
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

        {/* 10-MIN QUICK QUIZZES — FULL TITLES, ZERO TRUNCATION */}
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
                  onClick={() => recordVisit(s.title, '#/quick/' + s.id, '15 Qs · 10 min')}
                >
                  <span className="lp-quick-dot" style={{ background: s.color }}>
                    <Icon name={s.icon} size={16} color="#fff" />
                  </span>
                  <span className="lp-quick-info">
                    <b>{s.title}</b>
                    <span className="lp-quick-desc">{s.desc}</span>
                    <small>
                      15 Qs · 10 min{s.telugu ? ' · తెలుగు' : ''}
                    </small>
                  </span>
                  <Play size={14} className="lp-quick-play" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* COMPLETE EXAM CATALOG */}
        <CatalogExplorer open={open} />

        {/* REAL EXAM INTERFACES — COMPACT 4-CARD SPEC STRIP */}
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

        {/* UNIFIED FEATURES & AI ENGINE */}
        <section className="lp-sec" id="features" aria-labelledby="feat-h">
          <div className="lp-wrap">
            <div className="lp-head rv">
              <span className="lp-eyebrow">Features &amp; AI tools</span>
              <h2 id="feat-h">Everything you need in one place</h2>
              <p>Reports, fastest methods, exam journeys and AI tools — all included.</p>
            </div>
            <figure className="lp-feat-art rv" aria-hidden="false">
              <img
                src="./img/landing/shortcuts.webp"
                alt="Student finding a shortcut method for an exam problem"
                width={800}
                height={600}
                loading="lazy"
                decoding="async"
              />
            </figure>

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
                  {tool.langs && (
                    <span className="lp-tool-langs">
                      <Languages size={12} aria-hidden="true" /> English · తెలుగు · हिन्दी
                    </span>
                  )}
                  <span className="lp-tool-go">
                    Open <ArrowRight size={13} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* MERGED PRICING & COMPARISON — ₹0 FOREVER */}
        <section className="lp-sec lp-sec-alt" id="pricing" aria-labelledby="pricing-h">
          <div className="lp-wrap">
            <div className="lp-head rv">
              <span className="lp-eyebrow">Plans &amp; Pricing</span>
              <h2 id="pricing-h">₹0 forever — compare what you get</h2>
              <p>No hidden charges, no trial traps, no locked mocks.</p>
            </div>

            <div className="lp-price-split rv">
              <div className="lp-price-card">
                <div className="lp-price-art">
                  <img
                    src="./img/landing/progress.webp"
                    alt="Student reviewing her score progress on a chart"
                    width={800}
                    height={600}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <span className="lp-price-tag">Free Plan · Full access</span>
                <div className="lp-price-big">
                  ₹0 <small>forever</small>
                </div>
                <p className="lp-price-sub">No trial. No card. No locked mocks.</p>
                <ul className="lp-price-list">
                  {[
                    'All 191+ exams & detailed score reports',
                    'AI Studio, doubt solver & English tutor',
                    'Create & share your own exams',
                    'Challenge friends head-to-head',
                  ].map((t) => (
                    <li key={t}>
                      <Check size={16} />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
                <div className="lp-price-cta">{primaryStart}</div>
              </div>

              <div className="lp-compare">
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
          </div>
        </section>

        {/* INSTALL PWA + ABOUT CREATOR (TIGHTENED) */}
        <section className="lp-sec" id="about" aria-labelledby="about-h">
          <div className="lp-wrap lp-duo-stack">
            <div className="lp-app rv">
              <div className="lp-app-txt">
                <span className="lp-eyebrow">Install the app</span>
                <h2>Your exam prep, on your home screen</h2>
                <p>Built for Android &amp; iPhone browsers — install directly with zero app-store bloat.</p>
                <ul>
                  {[
                    [<Zap key="a" size={15} />, 'Opens instantly like a native app'],
                    [<WifiOff key="b" size={15} />, 'Loads smoothly on weak mobile data'],
                    [<Download key="c" size={15} />, 'Tiny download, always up to date'],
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
                <Phone src={IMG('m-dashboard')} alt="PrepNova dashboard on a phone" />
              </div>
            </div>

            <div className="lp-creator rv">
              <div className="lp-creator-photo">
                <CreatorAvatar size={150} />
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

        {/* FAQ — 2-COLUMN COMPACT GRID */}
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
            <img
              className="lp-final-art"
              src="./img/landing/celebrate.webp"
              alt="Student celebrating after finishing a mock test"
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
            />
            <div className="lp-final-copy">
            <h2>Your next mock is one tap away.</h2>
            <p>Start practising on the real exam interface — ₹0 forever, no card required.</p>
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

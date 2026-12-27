import { useCallback, useEffect, useMemo, useState, lazy, Suspense, type ReactNode } from 'react';
import { Bookmark, TrendingUp, LayoutDashboard, Library, SlidersHorizontal, BookOpenCheck, Sparkles, BarChart2, Mic, FileText, Settings as Cog, LogOut, Sun, Moon, Menu, Search, Layers, Keyboard, Newspaper, History, GraduationCap, Home, ChevronDown, FilePlus, FolderOpen, Swords, UserRound, MessagesSquare, BookOpen, PenLine, Wand2, Route, Camera, Layers3, Cloud } from 'lucide-react';
import { AppCtx, APP_NAME } from './ctx';
import { auth, GUEST, loadSettings, saveSettings, type Paper, type Settings, type User } from './store';
import { Spinner } from './ui/kit';
import Landing from './pages/Landing';
import AuthPage from './pages/Auth';
import Dashboard from './pages/Dashboard';
import QuickStart from './pages/QuickStart';
import InstallApp from './ui/InstallApp';
import CBT from './pages/CBT';
import CreatorPage, { WelcomeCard } from './pages/Creator';

const Catalog = lazy(() => import('./pages/Catalog'));
const ExamPage = lazy(() => import('./pages/ExamPage'));
const Builder = lazy(() => import('./pages/Builder'));
const Report = lazy(() => import('./pages/Report'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Learn = lazy(() => import('./pages/Learn'));
const Topic = lazy(() => import('./pages/Topic'));
const AIStudio = lazy(() => import('./pages/AIStudio'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const Skills = lazy(() => import('./pages/Skills'));
const Tutor = lazy(() => import('./pages/Tutor'));
import { track } from './track';
import { syncUser, backfill } from './sync';
import AskAI from './ui/AskAI';
import { setPageCtx } from './aictx';
import { EXAMS } from './exams';
const Admin = lazy(() => import('./pages/Admin'));
const Solve = lazy(() => import('./pages/Solve'));
const JourneyPage = lazy(() => import('./pages/Journey'));
const JourneysIndex = lazy(() => import('./pages/Journey').then((m) => ({ default: m.JourneysIndex })));
const Resume = lazy(() => import('./pages/Resume'));
const Typing = lazy(() => import('./pages/Typing'));
const Reading = lazy(() => import('./pages/Reading'));
const Writing = lazy(() => import('./pages/Writing'));
const CurrentAffairs = lazy(() => import('./pages/CurrentAffairs'));
const PYQHub = lazy(() => import('./pages/PYQHub'));
const Communication = lazy(() => import('./pages/Communication'));
const Challenges = lazy(() => import('./pages/Challenges'));
const ChallengeOpen = lazy(() => import('./pages/Challenges').then((m) => ({ default: m.ChallengeOpen })));
const CreateExam = lazy(() => import('./pages/CreateExam'));
const MyExams = lazy(() => import('./pages/MyExams'));
const Revision = lazy(() => import('./pages/Revision'));
const Account = lazy(() => import('./pages/Account'));
const Flashcards = lazy(() => import('./pages/Flashcards'));
const Doubt = lazy(() => import('./pages/Doubt'));
import CloudBadge from './ui/CloudBadge';
import { GateHost, GatePage, isSignedIn, requireAccount, LockBadge } from './ui/Gate';
import GuestBanner from './ui/GuestBanner';
import { guestMayStart, noteGuestMockStarted, isFullCatalogMock, freeMockUsed, FREE_MOCK_USED_REASON } from './guestMock';
import { session as cloudSession, cloudLogout, syncAll as cloudSyncAll } from './cloud';
import { loadSummaries } from './store';

function parse(): { path: string[]; q: URLSearchParams } { const h = location.hash.replace(/^#\/?/, ''); const [p, qs] = h.split('?'); return { path: p.split('/').filter(Boolean).map(decodeURIComponent), q: new URLSearchParams(qs || '') }; }

const NAV: { to: string; label: string; icon: ReactNode; group: string; tag?: string }[] = [
  { to: 'home', label: 'Dashboard', icon: <LayoutDashboard size={18} />, group: 'Prepare' },
  { to: 'exams', label: 'Exam Catalog', icon: <Library size={18} />, group: 'Prepare' },
  { to: 'build', label: 'Custom Test', icon: <SlidersHorizontal size={18} />, group: 'Prepare' },
  { to: 'create', label: 'Create your own exam', icon: <FilePlus size={18} />, group: 'Prepare' },
  { to: 'revision', label: 'Revision list', icon: <Bookmark size={18} />, group: 'Prepare' },
  { to: 'my-exams', label: 'My Exams', icon: <FolderOpen size={18} />, group: 'Prepare' },
  { to: 'journeys', label: 'Exam journeys & interview', icon: <Route size={18} />, group: 'Prepare' },
  { to: 'challenges', label: 'My Challenges', icon: <Swords size={18} />, group: 'Prepare' },
  { to: 'learn', label: 'Learn · Practice · Conquer', icon: <BookOpenCheck size={18} />, group: 'Prepare' },
  { to: 'doubt', label: 'Snap & ask a doubt', icon: <Camera size={18} />, group: 'Prepare', tag: 'AI' },
  { to: 'flashcards', label: 'Daily flashcards', icon: <Layers3 size={18} />, group: 'Prepare', tag: 'AI' },
  { to: 'solve', label: 'Solve my problem', icon: <Wand2 size={18} />, group: 'Prepare', tag: 'AI' },
  { to: 'ai', label: 'AI Studio', icon: <Sparkles size={18} />, group: 'Prepare', tag: 'AI' },
  { to: 'analytics', label: 'Analytics', icon: <BarChart2 size={18} />, group: 'Prepare' },
  { to: 'skills', label: 'Skills Hub', icon: <Layers size={18} />, group: 'Skills' },
  { to: 'skills/communication', label: 'Communication', icon: <MessagesSquare size={18} />, group: 'Skills' },
  { to: 'skills/reading', label: 'Reading speed', icon: <BookOpen size={18} />, group: 'Skills' },
  { to: 'skills/writing', label: 'Writing practice', icon: <PenLine size={18} />, group: 'Skills' },
  { to: 'tutor', label: 'AI English Tutor', icon: <Mic size={18} />, group: 'Skills', tag: 'AI' },
  { to: 'skills/typing', label: 'Typing Test', icon: <Keyboard size={18} />, group: 'Skills' },
  { to: 'skills/current-affairs', label: 'Current Affairs', icon: <Newspaper size={18} />, group: 'Skills' },
  { to: 'pyq', label: 'PYQ & Year Comparison', icon: <TrendingUp size={18} />, group: 'Prepare' },
  { to: 'resume', label: 'Resume & ATS', icon: <FileText size={18} />, group: 'Career', tag: 'AI' },
  ];

export default function App() {
  const [route, setRoute] = useState(parse);
  const [settings, setSettingsS] = useState<Settings>(loadSettings);
  const [user, setUser] = useState<User | null>(() => auth.current() ?? (localStorage.getItem('lp.guest') ? GUEST : null));
  const [paper, setPaper] = useState<Paper | null>(null);
  const [toastMsg, setToast] = useState(''); const [tick, setTick] = useState(0); const [open, setOpen] = useState(false); 
  useEffect(() => { const f = () => { setRoute(parse()); setOpen(false); scrollTo({ top: 0 }); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { if (!user) return; const p = sessionStorage.getItem('lp.gate.pending'); if (p) { sessionStorage.removeItem('lp.gate.pending'); setTimeout(() => requireAccount(p), 350); } }, [user?.id]); // eslint-disable-line
  useEffect(() => { document.documentElement.dataset.theme = settings.theme; document.documentElement.style.fontSize = `${settings.fontScale * 100}%`; }, [settings]);
  useEffect(() => {
    const LABEL: Record<string, string> = { revision: 'Revision list', home: 'Dashboard', '': 'Dashboard', exams: 'Exam catalog', exam: 'Exam page', build: 'Custom test builder', report: 'Test report', analytics: 'My analytics', learn: 'Learn', topic: 'Topic lesson', ai: 'AI Studio', settings: 'Settings', skills: 'Skills', tutor: 'Speaking tutor', journey: 'Learning journey', journeys: 'Learning journeys', solve: 'Solve my problem', resume: 'Resume', contact: 'About', challenge: 'Challenge', challenges: 'Challenges', create: 'Create exam', 'my-exams': 'My exams' };
    const path = route.path; const p0 = path[0] || '';
    const ex = p0 === 'exam' ? EXAMS.find((e) => e.id === path[1]) : undefined;
    setPageCtx({ route: path.join('/'), label: paper ? `Test: ${paper.title}` : LABEL[p0] ?? p0, examId: paper?.examId ?? ex?.id, exam: paper?.title ?? ex?.name, subject: p0 === 'topic' ? path[1] : undefined, topic: p0 === 'topic' ? decodeURIComponent(path[2] || '') : undefined });
  }, [route.path.join('/'), paper?.id]); // eslint-disable-line
  useEffect(() => { if (!toastMsg) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t); }, [toastMsg]);
  useEffect(() => { if (!user || user.id === 'guest') return; syncUser(user, false); backfill(user.id); if (!localStorage.getItem('lp.sync.ack')) { localStorage.setItem('lp.sync.ack', '1'); setToast('Your account details and test results are stored so the PrepNova admin can see progress.'); } }, [user?.id]); // eslint-disable-line
  useEffect(() => { // keep the cloud session tied to the matching profile, then quietly upload unsynced tests
    if (!user) return; const cs = cloudSession();
    if (cs && user.id !== 'guest' && user.email && cs.user.email.toLowerCase() !== user.email.toLowerCase()) { cloudLogout(); return; }
    const t = setTimeout(() => { void cloudSyncAll(loadSummaries(user.id)).catch(() => undefined); }, 4000); return () => clearTimeout(t);
  }, [user?.id]); // eslint-disable-line
  const nav = useCallback((to: string) => { location.hash = '#/' + to.replace(/^#?\/?/, ''); setRoute(parse()); }, []);
  const setSettings = (s: Settings) => { saveSettings(s); setSettingsS(s); };
  const logout = () => { auth.logout(); cloudLogout(); localStorage.removeItem('lp.guest'); setUser(null); nav(''); };
  const ctx = useMemo(() => user && { user, isGuest: user.id === 'guest', settings, setSettings, nav, toast: setToast, refresh: () => setTick((t) => t + 1), startPaper: (p: Paper) => { if (!guestMayStart(p)) { requireAccount(isFullCatalogMock(p) && freeMockUsed() ? FREE_MOCK_USED_REASON : 'Starting a mock or practice test'); return; } noteGuestMockStarted(p); track('mock_start', { exam: p.examId || '', kind: p.kind }); setPaper(p); }, logout, setUser, tick }, [user, settings, tick]); // eslint-disable-line

  const { path, q } = route; const p0 = path[0] || '';
  const toastEl = toastMsg && <div className="toast" role="status">{toastMsg}</div>;
  const onAuth = (u: User) => { setUser(u); const cm = localStorage.getItem('lp.cloud.msg'); if (cm) { localStorage.removeItem('lp.cloud.msg'); setToast(cm); } nav(q.get('next') || 'home'); };
  if (p0 === 'admin') return <Suspense fallback={null}><Admin path={path} /></Suspense>;
  if (p0 === 'login' || p0 === 'register') return <>{<AuthPage mode={p0} onDone={onAuth} />}{toastEl}</>;
  if ((!user || !ctx) && p0 === 'contact') return <div className="public-page"><header className="topnav"><div className="tn-inner"><a className="tn-brand" href="#/"><span className="brand-mark"><GraduationCap size={19} color="#fff" /></span>{APP_NAME}</a><div className="flex1" /><a className="btn btn-outline" href="#/login">Log in</a></div></header><main className="content"><CreatorPage /></main></div>;
  if ((!user || !ctx) && (p0 === 'exams' || p0 === 'exam' || p0 === 'report')) { setTimeout(() => { localStorage.setItem('lp.guest', '1'); setUser(GUEST); }, 0); return null; } // catalog, exam pages (landing / SEO links) and a guest's own report open in guest mode
  if ((!user || !ctx) && (p0 === 'challenge' || p0 === 'create' || p0 === 'solve')) { setTimeout(() => { localStorage.setItem('lp.guest', '1'); setUser(GUEST); }, 0); return null; }
  if ((!user || !ctx) && p0 === 'gate') { const next = q.get('next') || 'exams'; setTimeout(() => { localStorage.setItem('lp.guest', '1'); sessionStorage.setItem('lp.gate.pending', q.get('reason') || 'Starting a mock test'); setUser(GUEST); nav(next); }, 0); return null; }
  if (!user || !ctx) { if (p0 && p0 !== 'about') { setTimeout(() => nav('login?next=' + encodeURIComponent(path.join('/') + (q.toString() ? '?' + q : ''))), 0); return null; } return <Landing onGuest={() => { localStorage.setItem('lp.guest', '1'); setUser(GUEST); nav('home'); }} />; }
  if (p0 === '' ) { setTimeout(() => nav('home'), 0); }
  if (p0 === 'about') return <AppCtx.Provider value={ctx}><Landing onGuest={() => nav('home')} loggedIn /></AppCtx.Provider>;

  let page: ReactNode;
  switch (p0) {
    case 'exams': page = <Catalog cat={q.get('cat') || ''} query={q.get('q') || ''} />; break;
    case 'exam': page = <ExamPage id={path[1]} />; break;
    case 'build': page = <Builder examId={q.get('exam') || ''} preset={q} />; break;
    case 'pyq': page = <PYQHub exam={q.get('exam') || ''} />; break;
    case 'report': page = <Report id={path[1]} />; break;
    case 'analytics': page = !isSignedIn() ? <GatePage reason="Full analytics and live rank" /> : <Analytics tab={q.get('tab') || 'overview'} />; break;
    case 'learn': page = <Learn subject={path[1] || ''} />; break;
    case 'topic': page = <Topic subject={path[1]} topic={path[2]} tab={q.get('tab') || 'learn'} />; break;
    case 'ai': page = <AIStudio />; break;
    case 'settings': page = <SettingsPage />; break;
    case 'skills': page = path[1] === 'typing' ? <Typing /> : path[1] === 'reading' ? <Reading /> : path[1] === 'writing' ? <Writing /> : path[1] === 'current-affairs' ? <CurrentAffairs /> : path[1] === 'communication' ? <Communication /> : <Skills />; break;
    case 'tutor': page = <Tutor />; break;
    case 'journey': page = <JourneyPage id={path[1] || ''} stage={q.get('stage') || ''} />; break;
    case 'journeys': page = <JourneysIndex />; break;
    case 'solve': page = <Solve initial={q.get('q') || ''} />; break;
    case 'resume': page = <Resume />; break;
    case 'contact': page = <CreatorPage />; break;
    case 'challenge': page = <ChallengeOpen code={q.get('c') || ''} id={q.get('id') || undefined} />; break;
    case 'challenges': page = <Challenges />; break;
    case 'create': page = <CreateExam cfg={q.get('cfg') || ''} edit={q.get('edit') || ''} />; break;
    case 'my-exams': page = <MyExams />; break;
    case 'revision': page = <Revision />; break;
    case 'quick': page = <QuickStart id={path[1] || ''} />; break;
    case 'account': page = <Account />; break;
    case 'flashcards': page = isSignedIn() ? <Flashcards /> : <GatePage reason="Daily flashcards" />; break;
    case 'doubt': page = isSignedIn() ? <Doubt /> : <GatePage reason="The Snap & ask a doubt solver" />; break;
    default: page = <Dashboard />;
  }
  const cur = path.join('/');
  const isActive = (to: string) => (to === 'home' ? p0 === 'home' || p0 === '' : to === 'skills' ? cur === 'skills' || (p0 === 'skills' && !['typing', 'current-affairs'].includes(path[1])) : cur === to || (to === 'exams' && p0 === 'exam') || (to === 'learn' && p0 === 'topic') || (to !== 'skills' && to.indexOf('/') < 0 && cur.startsWith(to + '/')));
  const groups = Array.from(new Set(NAV.map((n) => n.group)));
  const GATED = new Set(['build', 'revision', 'my-exams', 'challenges', 'learn', 'doubt', 'flashcards', 'solve', 'ai', 'analytics', 'tutor', 'resume', 'skills/communication', 'skills/reading', 'skills/writing']);
  const onSearch = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const v = new FormData(e.currentTarget).get('q'); nav('exams?q=' + encodeURIComponent(String(v || ''))); };
  const PRIMARY = ['home', 'exams', 'learn', 'build', 'ai', 'analytics'];
  const SHORT: Record<string, string> = { home: 'Dashboard', exams: 'Exams', learn: 'Learn', build: 'Custom test', ai: 'AI Studio', analytics: 'Analytics' };
  const more = NAV.filter((n) => !PRIMARY.includes(n.to));
  const closeDetails = (e: React.MouseEvent) => (e.currentTarget.closest('details') as HTMLDetailsElement | null)?.removeAttribute('open');
  return (
    <AppCtx.Provider value={ctx}>
      {paper && <CBT paper={paper} onExit={() => setPaper(null)} />}
      <div className="shell" style={paper ? { display: 'none' } : undefined}>
        <div className={'scrim' + (open ? ' open' : '')} onClick={() => setOpen(false)} />
        <aside className={'side' + (open ? ' open' : '')} aria-label="Menu" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setOpen(false); }}>
          <a className="brand" href="#/home"><span className="brand-mark"><GraduationCap size={20} color="#fff" /></span><span>{APP_NAME}<small>Learn · Practice · Conquer</small></span></a>
          <nav className="nav">
            {groups.map((g) => <div key={g}><div className="nav-label">{g}</div>{NAV.filter((n) => n.group === g).map((n) => <a key={n.to} href={'#/' + n.to} className={isActive(n.to) ? 'active' : ''}>{n.icon}{n.label}{n.tag && <span className="tag">AI</span>}{GATED.has(n.to) && <LockBadge text="" className="nav-lock" />}</a>)}</div>)}
            <div className="nav-label">Account</div>
            <a href="#/account" className={p0 === 'account' ? 'active' : ''}><Cloud size={18} />Account & sync</a>
            <a href="#/settings" className={p0 === 'settings' ? 'active' : ''}><Cog size={18} />Settings</a>
            <a href="#/contact" className={p0 === 'contact' ? 'active' : ''}><UserRound size={18} />About & contact</a>
            <a href="./classic.html"><History size={18} />Classic RRB Clerk mock</a>
          </nav>
          <div className="side-foot"><div className="row" style={{ gap: 10 }}><div className="avatar" style={{ background: user.color }}>{user.name[0]?.toUpperCase()}</div><div className="flex1" style={{ minWidth: 0 }}><div className="bold small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div><div className="tiny muted">{ctx.isGuest ? 'Guest' : user.email}</div></div><button className="btn btn-ghost btn-icon" aria-label="Log out" onClick={logout}><LogOut size={17} /></button></div></div>
        </aside>
        <div className="main">
          <header className="topnav">
            <div className="tn-inner">
              <button className="btn btn-ghost btn-icon burger" aria-label="Menu" onClick={() => setOpen(true)}><Menu size={20} /></button>
              <a className="tn-brand" href="#/home"><span className="brand-mark"><GraduationCap size={19} color="#fff" /></span>{APP_NAME}</a>
              <form className="tn-search" onSubmit={onSearch}><Search size={16} /><input className="input" name="q" placeholder="Search exams" defaultValue={q.get('q') || ''} key={cur} aria-label="Search exams" /></form>
              <div className="flex1" />
              <button className="btn btn-ghost btn-icon ai-top" aria-label="Ask AI tutor" title="Ask AI" onClick={() => { if (requireAccount('The Ask AI tutor')) window.dispatchEvent(new Event('pn-ask-ai')); }}><Sparkles size={19} /></button>
              <CloudBadge />
              <InstallApp />
              <button className="btn btn-ghost btn-icon" aria-label="Toggle theme" onClick={() => setSettings({ ...settings, theme: settings.theme === 'dark' ? 'light' : 'dark' })}>{settings.theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</button>
              <details className="tn-user"><summary aria-label="Account"><div className="avatar" style={{ background: user.color }}>{user.name[0]?.toUpperCase()}</div></summary>
                <div className="tn-menu" onClick={closeDetails}><div className="lbl">{user.name}{ctx.isGuest ? ' · Guest' : ''}</div><a href="#/account"><Cloud size={17} />Account & sync</a><a href="#/settings"><Cog size={17} />Settings</a><a href="#/contact"><UserRound size={17} />About & contact</a><a href="#/challenges"><Swords size={17} />My challenges</a><a href="#/" onClick={(e) => { e.preventDefault(); logout(); }}><LogOut size={17} />Log out</a></div>
              </details>
            </div>
          </header>
          <GuestBanner />
          <main className="content fade" key={cur + tick}>{(p0 === 'home' || p0 === '') && <WelcomeCard name={user.name.split(' ')[0]} />}<Suspense fallback={<div className="sk-page" aria-busy="true" aria-label="Loading"><div className="skeleton sk-title" /><div className="skeleton sk-line" style={{ width: '72%' }} /><div className="skeleton sk-card" /><div className="skeleton sk-card" /></div>}>{page}</Suspense><footer className="app-footer"><a href="#/contact">About & contact</a>·<a href="./blog/">Blog / Guides</a>·<a href="./classic.html">Classic mock</a><div className="mt8">Built by Ramisetty Harsha Vardhan · Not affiliated with any exam body.</div></footer></main>
        </div>
        <nav className="bottom-nav">
          {[['home', 'Home', <LayoutDashboard size={22} key="a" />], ['exams', 'Exams', <Library size={22} key="b" />], ['learn', 'Learn', <BookOpenCheck size={22} key="c" />], ['tutor', 'Tutor', <Mic size={22} key="d" />], ['analytics', 'Stats', <BarChart2 size={22} key="e" />]].map(([to, l, ic]) => <a key={to as string} href={'#/' + to} className={isActive(to as string) ? 'active' : ''}>{ic}{l}{GATED.has(to as string) && <LockBadge text="" className="bn-lock" />}</a>)}
        </nav>
      </div>
      <AskAI uid={user.id} goal={user.goal} hideFab={!!paper} />
      {toastEl}
      <GateHost />
    </AppCtx.Provider>
  );
}

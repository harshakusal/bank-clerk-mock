import { useCallback, useEffect, useMemo, useState, lazy, Suspense, type ReactNode } from 'react';
import { LayoutDashboard, Library, SlidersHorizontal, BookOpenCheck, Sparkles, BarChart2, Mic, FileText, Settings as Cog, LogOut, Sun, Moon, Menu, Search, Layers, Keyboard, Newspaper, History, GraduationCap, Home } from 'lucide-react';
import { AppCtx, APP_NAME } from './ctx';
import { auth, GUEST, loadSettings, saveSettings, type Paper, type Settings, type User } from './store';
import { Spinner } from './ui/kit';
import Landing from './pages/Landing';
import AuthPage from './pages/Auth';
import Dashboard from './pages/Dashboard';
import CBT from './pages/CBT';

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
const Resume = lazy(() => import('./pages/Resume'));
const Typing = lazy(() => import('./pages/Typing'));
const Reading = lazy(() => import('./pages/Reading'));
const Writing = lazy(() => import('./pages/Writing'));
const CurrentAffairs = lazy(() => import('./pages/CurrentAffairs'));
const Communication = lazy(() => import('./pages/Communication'));

function parse(): { path: string[]; q: URLSearchParams } { const h = location.hash.replace(/^#\/?/, ''); const [p, qs] = h.split('?'); return { path: p.split('/').filter(Boolean).map(decodeURIComponent), q: new URLSearchParams(qs || '') }; }

const NAV: { to: string; label: string; icon: ReactNode; group: string; tag?: string }[] = [
  { to: 'home', label: 'Dashboard', icon: <LayoutDashboard size={18} />, group: 'Prepare' },
  { to: 'exams', label: 'Exam Catalog', icon: <Library size={18} />, group: 'Prepare' },
  { to: 'build', label: 'Custom Test', icon: <SlidersHorizontal size={18} />, group: 'Prepare' },
  { to: 'learn', label: 'Learn · Practice · Conquer', icon: <BookOpenCheck size={18} />, group: 'Prepare' },
  { to: 'ai', label: 'AI Studio', icon: <Sparkles size={18} />, group: 'Prepare', tag: 'AI' },
  { to: 'analytics', label: 'Analytics', icon: <BarChart2 size={18} />, group: 'Prepare' },
  { to: 'skills', label: 'Skills Hub', icon: <Layers size={18} />, group: 'Skills' },
  { to: 'tutor', label: 'AI English Tutor', icon: <Mic size={18} />, group: 'Skills', tag: 'AI' },
  { to: 'skills/typing', label: 'Typing Test', icon: <Keyboard size={18} />, group: 'Skills' },
  { to: 'skills/current-affairs', label: 'Current Affairs', icon: <Newspaper size={18} />, group: 'Skills' },
  { to: 'resume', label: 'Resume & ATS', icon: <FileText size={18} />, group: 'Career', tag: 'AI' },
  { to: 'settings', label: 'Settings', icon: <Cog size={18} />, group: 'Account' },
];

export default function App() {
  const [route, setRoute] = useState(parse);
  const [settings, setSettingsS] = useState<Settings>(loadSettings);
  const [user, setUser] = useState<User | null>(() => auth.current() ?? (localStorage.getItem('lp.guest') ? GUEST : null));
  const [paper, setPaper] = useState<Paper | null>(null);
  const [toastMsg, setToast] = useState(''); const [tick, setTick] = useState(0); const [open, setOpen] = useState(false); const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const f = () => { setRoute(parse()); setOpen(false); scrollTo({ top: 0 }); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { const f = () => setScrolled(scrollY > 4); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  useEffect(() => { document.documentElement.dataset.theme = settings.theme; document.documentElement.style.fontSize = `${settings.fontScale * 100}%`; }, [settings]);
  useEffect(() => { if (!toastMsg) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t); }, [toastMsg]);
  const nav = useCallback((to: string) => { location.hash = '#/' + to.replace(/^#?\/?/, ''); }, []);
  const setSettings = (s: Settings) => { saveSettings(s); setSettingsS(s); };
  const logout = () => { auth.logout(); localStorage.removeItem('lp.guest'); setUser(null); nav(''); };
  const ctx = useMemo(() => user && { user, isGuest: user.id === 'guest', settings, setSettings, nav, toast: setToast, refresh: () => setTick((t) => t + 1), startPaper: setPaper, logout, setUser, tick }, [user, settings, tick]); // eslint-disable-line

  const { path, q } = route; const p0 = path[0] || '';
  const toastEl = toastMsg && <div className="toast" role="status">{toastMsg}</div>;
  const onAuth = (u: User) => { setUser(u); nav(q.get('next') || 'home'); };
  if (p0 === 'login' || p0 === 'register') return <>{<AuthPage mode={p0} onDone={onAuth} />}{toastEl}</>;
  if (!user || !ctx) { if (p0 && p0 !== 'about') { setTimeout(() => nav('login?next=' + encodeURIComponent(path.join('/') + (q.toString() ? '?' + q : ''))), 0); return null; } return <Landing onGuest={() => { localStorage.setItem('lp.guest', '1'); setUser(GUEST); nav('home'); }} />; }
  if (p0 === '' ) { setTimeout(() => nav('home'), 0); }
  if (p0 === 'about') return <AppCtx.Provider value={ctx}><Landing onGuest={() => nav('home')} loggedIn /></AppCtx.Provider>;

  let page: ReactNode;
  switch (p0) {
    case 'exams': page = <Catalog cat={q.get('cat') || ''} query={q.get('q') || ''} />; break;
    case 'exam': page = <ExamPage id={path[1]} />; break;
    case 'build': page = <Builder examId={q.get('exam') || ''} preset={q} />; break;
    case 'report': page = <Report id={path[1]} />; break;
    case 'analytics': page = <Analytics tab={q.get('tab') || 'overview'} />; break;
    case 'learn': page = <Learn subject={path[1] || ''} />; break;
    case 'topic': page = <Topic subject={path[1]} topic={path[2]} tab={q.get('tab') || 'learn'} />; break;
    case 'ai': page = <AIStudio />; break;
    case 'settings': page = <SettingsPage />; break;
    case 'skills': page = path[1] === 'typing' ? <Typing /> : path[1] === 'reading' ? <Reading /> : path[1] === 'writing' ? <Writing /> : path[1] === 'current-affairs' ? <CurrentAffairs /> : path[1] === 'communication' ? <Communication /> : <Skills />; break;
    case 'tutor': page = <Tutor />; break;
    case 'resume': page = <Resume />; break;
    default: page = <Dashboard />;
  }
  const cur = path.join('/');
  const isActive = (to: string) => (to === 'home' ? p0 === 'home' || p0 === '' : to === 'skills' ? cur === 'skills' || (p0 === 'skills' && !['typing', 'current-affairs'].includes(path[1])) : cur === to || (to === 'exams' && p0 === 'exam') || (to === 'learn' && p0 === 'topic') || (to !== 'skills' && cur.startsWith(to + '/')));
  const groups = Array.from(new Set(NAV.map((n) => n.group)));
  const onSearch = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const v = new FormData(e.currentTarget).get('q'); nav('exams?q=' + encodeURIComponent(String(v || ''))); };
  return (
    <AppCtx.Provider value={ctx}>
      {paper && <CBT paper={paper} onExit={() => setPaper(null)} />}
      <div className="shell" style={paper ? { display: 'none' } : undefined}>
        <aside className={'side' + (open ? ' open' : '')}>
          <a className="brand" href="#/home"><span className="brand-mark"><GraduationCap size={20} /></span><span>{APP_NAME}<small>Learn · Practise · Conquer</small></span></a>
          <nav className="nav">
            {groups.map((g) => <div key={g}><div className="nav-label">{g}</div>{NAV.filter((n) => n.group === g).map((n) => <a key={n.to} href={'#/' + n.to} className={isActive(n.to) ? 'active' : ''}>{n.icon}{n.label}{n.tag && <span className="tag">{n.tag}</span>}</a>)}</div>)}
            <div className="nav-label">More</div>
            <a href="./classic.html"><History size={18} />Classic RRB Clerk mock</a>
            <a href="#/about"><Home size={18} />About {APP_NAME}</a>
          </nav>
          <div className="side-foot">
            <div className="row"><div className="avatar" style={{ background: user.color }}>{user.name[0]?.toUpperCase()}</div><div className="flex1"><div className="bold small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div><div className="tiny muted">{ctx.isGuest ? 'Guest · data on this device' : 'Local account'}</div></div><button className="btn btn-ghost btn-icon" title="Log out" aria-label="Log out" onClick={logout}><LogOut size={17} /></button></div>
          </div>
        </aside>
        <div className={'scrim' + (open ? ' open' : '')} onClick={() => setOpen(false)} />
        <div className="main">
          <header className={'top' + (scrolled ? ' scrolled' : '')}>
            <button className="btn btn-ghost btn-icon burger" aria-label="Menu" onClick={() => setOpen(true)}><Menu size={20} /></button>
            <form className="search" onSubmit={onSearch}><Search size={17} /><input className="input" name="q" placeholder="Search 90+ exams — SSC CGL, NEET, IBPS PO…" defaultValue={q.get('q') || ''} key={cur} /></form>
            <div className="flex1" />
            <button className="btn btn-ghost btn-icon" aria-label="Toggle theme" onClick={() => setSettings({ ...settings, theme: settings.theme === 'dark' ? 'light' : 'dark' })}>{settings.theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</button>
            <a className="btn btn-primary btn-sm hide-sm" href="#/build"><SlidersHorizontal size={15} />New test</a>
          </header>
          <main className="content fade" key={cur + tick}><Suspense fallback={<Spinner label="Loading…" />}>{page}</Suspense></main>
        </div>
        <nav className="bottom-nav">
          {[['home', 'Home', <LayoutDashboard size={20} key="a" />], ['exams', 'Exams', <Library size={20} key="b" />], ['learn', 'Learn', <BookOpenCheck size={20} key="c" />], ['tutor', 'Tutor', <Mic size={20} key="d" />], ['analytics', 'Stats', <BarChart2 size={20} key="e" />]].map(([to, l, ic]) => <a key={to as string} href={'#/' + to} className={isActive(to as string) ? 'active' : ''}>{ic}{l}</a>)}
        </nav>
      </div>
      {toastEl}
    </AppCtx.Provider>
  );
}

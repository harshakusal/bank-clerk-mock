import { useEffect, useMemo, useState } from 'react';
import { isSignedIn } from '../ui/Gate';
import { Lock, ArrowRight, Search, Brain, Camera, Trophy, Layers, Languages, Calculator, Check, Sparkles, ChevronRight } from 'lucide-react';
import { EXAMS, totalQs } from '../exams';
import { uiThemeOf, themeBadge, THEMES, type UiTheme } from '../uiTheme';

type Open = (hash: string) => void;
const ORDER: UiTheme[] = ['tcs-ion', 'nta-cbt', 'upsc-omr', 'gate-cbt'];
const TRY: Record<UiTheme, [string, string]> = { 'tcs-ion': ['ibps-po-pre', 'IBPS PO Prelims'], 'nta-cbt': ['jee-main', 'JEE Main'], 'upsc-omr': ['up-police-constable', 'UP Police Constable'], 'gate-cbt': ['gate-cs', 'GATE CS'] };
const NAMES: Record<UiTheme, string> = { 'tcs-ion': 'TCS iON CBT', 'nta-cbt': 'NTA CBT', 'upsc-omr': 'OMR Bubble Sheet', 'gate-cbt': 'GATE CBT + Calc' };
const FOR: Record<UiTheme, string> = { 'tcs-ion': 'IBPS · SBI · SSC · RRB · LIC', 'nta-cbt': 'JEE · NEET · CUET · UGC NET', 'upsc-omr': 'UPSC · NDA · CDS · PSC · Police', 'gate-cbt': 'GATE · CAT' };

/** Tiny faithful sketch of each real exam screen — pure CSS, no images. */
export function MiniUI({ t, live }: { t: UiTheme; live?: boolean }) {
  const [pick, setPick] = useState(1);
  const pal = Array.from({ length: 20 }, (_, i) => (['an', 'na', 'nv', 'mk', 'am'] as const)[[0, 1, 2, 0, 3, 4, 2, 1, 0, 2][i % 10]]);
  const opts = ['a', 'b', 'c', 'd'];
  return (
    <div className={'mini mini-' + t} aria-hidden="true">
      <div className="mini-head">{t === 'tcs-ion' && <><b className="mh-logo">iON</b><span>IBPS PO Prelims</span><em>Time Left 42:18</em></>}{t === 'nta-cbt' && <><b className="mh-logo">NTA</b><span>JEE (Main) — Paper 1</span><em>Remaining 01:52:07</em></>}{t === 'upsc-omr' && <><b className="mh-logo">A</b><span>TEST BOOKLET · SERIES A</span><em>Roll 2026 0418</em></>}{t === 'gate-cbt' && <><b className="mh-logo">CBT</b><span>GATE · Computer Science</span><em>Calc ▦</em></>}</div>
      {t === 'nta-cbt' && <div className="mini-strip"><span>Candidate</span><span>Subject: Physics</span><span className="pill">01:52:07</span></div>}
      {(t === 'tcs-ion' || t === 'gate-cbt') && <div className="mini-tabs"><i className="on">Reasoning</i><i>Quant</i><i>English</i></div>}
      <div className="mini-body">
        <div className="mini-q">
          <div className="mini-qno">{t === 'upsc-omr' ? 'Q.14.' : 'Question No. 14'}<small>{t === 'upsc-omr' ? '+1 / −⅓' : '+1 | −0.25'}</small></div>
          <div className="mini-line w90" /><div className="mini-line w70" />
          {opts.map((o, i) => <button key={o} tabIndex={-1} className={'mini-opt' + (pick === i ? ' sel' : '')} onClick={() => live && setPick(i)}><span className="mo-k">{t === 'upsc-omr' ? '(' + o + ')' : ''}</span><i className="mo-r" /><s className={'w' + (50 + i * 8)} /></button>)}
          <div className="mini-bar">{t === 'nta-cbt' ? <><u className="g">SAVE &amp; NEXT</u><u className="w">CLEAR</u><u className="o">SAVE &amp; MARK</u><u className="b">MARK &amp; NEXT</u></> : t === 'upsc-omr' ? <><u className="w">Doubtful ★</u><u className="w">Erase</u><u className="m">Next →</u></> : <><u className="v">Mark for Review &amp; Next</u><u className="w">Clear Response</u><u className="g">Save &amp; Next</u></>}</div>
        </div>
        {t === 'upsc-omr' ? <div className="mini-omr">{[12, 13, 14, 15, 16, 17, 18].map((n) => <div key={n} className={n === 14 ? 'cur' : ''}><b>{n}</b>{opts.map((o, k) => <i key={o} className={(n === 14 ? pick === k : (n * 3 + k) % 4 === 0 && n !== 15) ? 'fill' : ''}>{o.toUpperCase()}</i>)}</div>)}</div>
          : <div className="mini-pal"><div className="mini-ph">{t === 'gate-cbt' ? 'Question Navigator' : t === 'nta-cbt' ? 'Palette' : 'Question Palette'}</div><div className="mini-grid">{pal.map((s, i) => <i key={i} className={'pq2 ' + s}>{i + 1}</i>)}</div>{t === 'gate-cbt' && <div className="mini-calc"><Calculator size={11} /> 7 8 9 ÷ · sin cos log</div>}</div>}
      </div>
    </div>
  );
}

export function HeroSwitcher({ open, onSearch }: { open: Open; onSearch: (q: string) => void }) {
  const [i, setI] = useState(0); const [hold, setHold] = useState(false); const [q, setQ] = useState('');
  useEffect(() => { if (hold || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = setInterval(() => setI((x) => (x + 1) % 4), 4500); return () => clearInterval(t); }, [hold]);
  const t = ORDER[i]; const n = EXAMS.filter((e) => uiThemeOf(e) === t).length;
  return (
    <div className="lp-switch" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)}>
      <div className="lp-switch-tabs" role="tablist" aria-label="Real exam interfaces">{ORDER.map((k, j) => <button key={k} role="tab" aria-selected={i === j} className={i === j ? 'on' : ''} onClick={() => { setI(j); setHold(true); }}>{NAMES[k]}</button>)}</div>
      <div className="lp-switch-stage"><MiniUI t={t} live key={t} /></div>
      <div className="lp-switch-foot"><div><b>{THEMES[t].org}</b><span>{n} exams · {FOR[t]}</span></div><button className="lp-btn lp-btn-sm lp-btn-grad" onClick={() => open('#/exam/' + TRY[t][0])}>{!isSignedIn() && <Lock size={13} />}Try {TRY[t][1]} <ArrowRight size={15} /></button></div>
      <form className="lp-launch" onSubmit={(e) => { e.preventDefault(); onSearch(q); }}><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type any exam — Police Constable, RRB NTPC, GATE…" aria-label="Find an exam" /><button>Go</button></form>
    </div>
  );
}

export function HallSection({ open }: { open: Open }) {
  const info: Record<UiTheme, string[]> = {
    'tcs-ion': ['Blue iON header, section tabs & info pop-over', '5-state palette: answered, not answered, not visited, review, answered + review', 'Question Paper & Instructions pop-ups'],
    'nta-cbt': ['Navy + saffron header with candidate strip', 'SAVE & NEXT · CLEAR · SAVE & MARK · MARK & NEXT', 'Palette with live status counters'],
    'upsc-omr': ['Test-booklet series A–D on warm exam paper', 'Click a bubble — the OMR sheet fills in real time', 'Negative-marking notice and jump-to-question'],
    'gate-cbt': ['Built-in scientific calculator + scratchpad', 'Slate & blue IIT / IIM-style layout', 'Section tabs and question navigator'],
  };
  return (
    <section className="lp-sec" id="interfaces" aria-labelledby="hall-h">
      <div className="lp-head rv"><span className="lp-eyebrow">Real exam interfaces</span><h2 id="hall-h">Feels like the actual exam hall</h2><p>Every exam opens in the screen you will really write it on — so test day holds no surprises.</p></div>
      <div className="lp-hall">{ORDER.map((t, k) => <article key={t} className="lp-hall-card rv" style={{ transitionDelay: k * 60 + 'ms' }}>
        <MiniUI t={t} /><div className="lp-hall-txt"><h3>{NAMES[t]}</h3><div className="lp-hall-for">{FOR[t]}</div><ul>{info[t].map((x) => <li key={x}><Check size={13} />{x}</li>)}</ul>
          <button className="lp-link" onClick={() => open('#/exam/' + TRY[t][0])}>{!isSignedIn() && <Lock size={13} />}Take a {TRY[t][1]} mock <ArrowRight size={14} /></button></div></article>)}</div>
    </section>
  );
}

const GROUPS: { id: string; label: string; match: (e: (typeof EXAMS)[number]) => boolean; cat: string }[] = [
  { id: 'banking', label: 'Banking', match: (e) => e.cat === 'Banking' || e.cat === 'Insurance', cat: 'Banking' },
  { id: 'ssc', label: 'SSC', match: (e) => e.cat === 'SSC', cat: 'SSC' },
  { id: 'rail', label: 'Railways', match: (e) => e.cat === 'Railways', cat: 'Railways' },
  { id: 'police', label: 'Police & Defence', match: (e) => e.cat === 'Police' || /^(cds|nda|afcat|agniveer|upsc-capf)/.test(e.id), cat: 'Police' },
  { id: 'psc', label: 'State PSC & UPSC', match: (e) => e.cat === 'State PSC' || /^upsc-(cse|csat)/.test(e.id), cat: 'State PSC' },
  { id: 'prof', label: 'Engineering, Medical & MBA', match: (e) => ['Engineering Entrance', 'Medical Entrance', 'MBA & Law', 'GATE & Engineering'].includes(e.cat), cat: 'Engineering Entrance' },
];
const negTxt = (n: number) => (n === 0 ? 'No negative' : Math.abs(n - 1 / 3) < 1e-6 ? '−1/3' : '−' + Math.round(n * 100) / 100);
export function CatalogExplorer({ open }: { open: Open }) {
  const [g, setG] = useState('police');
  const grp = GROUPS.find((x) => x.id === g)!;
  const list = useMemo(() => { const all = EXAMS.filter(grp.match); const rank = (e: (typeof EXAMS)[number]) => (g === 'police' && e.cat === 'Police' ? 0 : 1) * 2 + (e.popular ? 0 : 1); return all.sort((a, b) => rank(a) - rank(b)); }, [g]); // eslint-disable-line
  return (
    <section className="lp-sec" id="exams" aria-labelledby="cat-h">
      <div className="lp-head rv"><span className="lp-eyebrow">{EXAMS.length} exam papers</span><h2 id="cat-h">Complete Indian exam catalog</h2><p>Pick a category — each mock shows its real pattern and the interface it uses.</p></div>
      <div className="lp-xtabs" role="tablist" aria-label="Exam categories">{GROUPS.map((x) => <button key={x.id} role="tab" aria-selected={g === x.id} className={g === x.id ? 'on' : ''} onClick={() => setG(x.id)}>{x.label}<small>{EXAMS.filter(x.match).length}</small></button>)}</div>
      <div className="lp-xgrid">{list.slice(0, 9).map((e) => <article key={e.id} className="lp-xcard"><button onClick={() => open('#/exam/' + e.id)}>
        <div className="lp-xtop"><span className={'ui-badge badge ui-' + uiThemeOf(e)}>{themeBadge(e)}</span>{e.popular && <span className="lp-hot">Popular</span>}</div>
        <h3>{e.short}</h3><p>{e.name}</p><div className="lp-xmeta"><span>{totalQs(e)} Qs</span><span>{e.minutes} min</span><span>{negTxt(e.sections[0].neg)}</span></div></button></article>)}</div>
      <div className="lp-center"><button className="lp-btn lp-btn-outline" onClick={() => open('#/exams?cat=' + encodeURIComponent(grp.cat))}>See all {list.length} in {grp.label} <ChevronRight size={16} /></button></div>
    </section>
  );
}

export function AiBento({ open }: { open: Open }) {
  const items: { c: string; icon: JSX.Element; title: string; text: string; to: string; big?: boolean }[] = [
    { c: '#6366f1', icon: <Sparkles size={20} />, title: 'Gemini AI Tutor', text: 'Stuck on a question? Get step-by-step explanations in English, తెలుగు or हिन्दी.', to: '#/tutor', big: true },
    { c: '#ec4899', icon: <Brain size={20} />, title: 'Mistake Coach', text: 'Finds the patterns behind your wrong answers and tells you what to fix first.', to: '#/analytics' },
    { c: '#10b981', icon: <Camera size={20} />, title: 'Photo Doubt Solver', text: 'Snap a question — see every method, with the fastest marked.', to: '#/doubt' },
    { c: '#f59e0b', icon: <Trophy size={20} />, title: 'Live peer rank', text: 'Real percentile and leaderboard from other aspirants on the same exam.', to: '#/challenges' },
    { c: '#0ea5e9', icon: <Layers size={20} />, title: 'Spaced-repetition flashcards', text: 'Your mistakes become SM-2 flashcards, scheduled right before you forget.', to: '#/flashcards' },
  ];
  return (
    <section className="lp-sec" id="ai" aria-labelledby="ai-h">
      <div className="lp-head rv"><span className="lp-eyebrow">AI learning engine</span><h2 id="ai-h">Practice that learns from you</h2></div>
      <div className="lp-bento">{items.map((x, k) => <article key={x.title} className={'lp-bcard rv' + (x.big ? ' big' : '')} style={{ ['--c' as string]: x.c, transitionDelay: k * 50 + 'ms' }}>
        <span className="lp-bic">{x.icon}</span><h3>{x.title}</h3><p>{x.text}</p>
        {x.big && <div className="lp-langs"><Languages size={14} />{['English', 'తెలుగు', 'हिन्दी'].map((l) => <b key={l}>{l}</b>)}</div>}
        <button className="lp-link" onClick={() => open(x.to)}>Explore <ArrowRight size={14} /></button></article>)}</div>
    </section>
  );
}

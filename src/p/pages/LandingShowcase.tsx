import { useEffect, useMemo, useState } from 'react';
import { isSignedIn } from '../ui/Gate';
import {
  Lock,
  ArrowRight,
  Brain,
  Camera,
  Trophy,
  Layers,
  Languages,
  Calculator,
  Check,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { EXAMS, totalQs } from '../exams';
import { uiThemeOf, themeBadge, THEMES, type UiTheme } from '../uiTheme';

type Open = (hash: string) => void;

const ORDER: UiTheme[] = ['tcs-ion', 'nta-cbt', 'upsc-omr', 'gate-cbt'];
const TRY: Record<UiTheme, [string, string]> = {
  'tcs-ion': ['ibps-po-pre', 'IBPS PO Prelims'],
  'nta-cbt': ['jee-main', 'JEE Main'],
  'upsc-omr': ['ap-police-constable-pre', 'AP Police Constable'],
  'gate-cbt': ['gate-cs', 'GATE CS'],
};
const NAMES: Record<UiTheme, string> = {
  'tcs-ion': 'TCS iON CBT',
  'nta-cbt': 'NTA CBT',
  'upsc-omr': 'OMR Sheet',
  'gate-cbt': 'GATE CBT',
};
const FULL_NAMES: Record<UiTheme, string> = {
  'tcs-ion': 'TCS iON CBT',
  'nta-cbt': 'NTA CBT',
  'upsc-omr': 'OMR Bubble Sheet',
  'gate-cbt': 'GATE CBT + Calculator',
};
const FOR: Record<UiTheme, string> = {
  'tcs-ion': 'IBPS · SBI · SSC · RRB · LIC',
  'nta-cbt': 'JEE · NEET · CUET · UGC NET',
  'upsc-omr': 'UPSC · NDA · CDS · State PSC · Police',
  'gate-cbt': 'GATE · CAT',
};

const SAMPLES: Record<UiTheme, { q: string; opts: string[]; defaultPick: number }> = {
  'tcs-ion': {
    q: 'A train 180 m long crosses a platform 220 m long in 20 seconds. What is the speed of the train?',
    opts: ['64 km/h', '72 km/h', '80 km/h', '54 km/h'],
    defaultPick: 1,
  },
  'nta-cbt': {
    q: 'A particle moves on a circle of radius R with constant speed v. Its average acceleration over half a revolution is:',
    opts: ['v² / R', '2v² / πR', 'v² / 2R', 'Zero'],
    defaultPick: 1,
  },
  'upsc-omr': {
    q: 'Which river, known as Dakshina Ganga, enters the Bay of Bengal through Andhra Pradesh?',
    opts: ['Krishna', 'Godavari', 'Penna', 'Tungabhadra'],
    defaultPick: 1,
  },
  'gate-cbt': {
    q: 'What is the tight worst-case time complexity to build a binary max-heap from an unsorted array of n elements?',
    opts: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'],
    defaultPick: 0,
  },
};

/** Clean, realistic preview of each real exam screen — pure CSS & HTML, interactive when live. */
export function MiniUI({ t, live, compact }: { t: UiTheme; live?: boolean; compact?: boolean }) {
  const sample = SAMPLES[t];
  const [pick, setPick] = useState(sample.defaultPick);
  const pal = Array.from(
    { length: compact ? 15 : 20 },
    (_, i) => (['an', 'na', 'nv', 'mk', 'am'] as const)[[0, 1, 2, 0, 3, 4, 2, 1, 0, 2][i % 10]],
  );
  const letters = ['a', 'b', 'c', 'd'];

  return (
    <div className={'mini mini-' + t + (compact ? ' mini-compact' : '')} aria-hidden={!live}>
      <div className="mini-head">
        {t === 'tcs-ion' && (
          <>
            <b className="mh-logo">iON</b>
            <span>IBPS PO Prelims</span>
            <em>42:18</em>
          </>
        )}
        {t === 'nta-cbt' && (
          <>
            <b className="mh-logo">NTA</b>
            <span>JEE (Main) · Paper 1</span>
            <em>01:52:07</em>
          </>
        )}
        {t === 'upsc-omr' && (
          <>
            <b className="mh-logo">A</b>
            <span>TEST BOOKLET · SERIES A</span>
            <em>OMR Sheet</em>
          </>
        )}
        {t === 'gate-cbt' && (
          <>
            <b className="mh-logo">CBT</b>
            <span>GATE · Computer Science</span>
            <em>Calc ▦</em>
          </>
        )}
      </div>

      {t === 'nta-cbt' && (
        <div className="mini-strip">
          <span>Physics</span>
          <span>Section A</span>
          <span className="pill">01:52:07</span>
        </div>
      )}

      {(t === 'tcs-ion' || t === 'gate-cbt') && (
        <div className="mini-tabs">
          <i className="on">{t === 'gate-cbt' ? 'CS Core' : 'Quant'}</i>
          <i>{t === 'gate-cbt' ? 'Aptitude' : 'Reasoning'}</i>
          <i>{t === 'gate-cbt' ? 'Maths' : 'English'}</i>
        </div>
      )}

      <div className="mini-body">
        <div className="mini-q">
          <div className="mini-qno">
            <span>{t === 'upsc-omr' ? 'Q.14' : 'Question 14'}</span>
            <small>{t === 'upsc-omr' ? '+1 · No neg' : '+1 | −0.25'}</small>
          </div>
          {compact ? (
            <>
              <div className="mini-line w90" />
              <div className="mini-line w70" />
            </>
          ) : (
            <p className="mini-qtext">{sample.q}</p>
          )}
          <div className="mini-opts">
            {letters.map((o, i) => (
              <button
                key={o}
                type="button"
                tabIndex={live ? 0 : -1}
                className={'mini-opt' + (pick === i ? ' sel' : '')}
                onClick={() => live && setPick(i)}
              >
                <i className="mo-r" />
                {compact ? (
                  <s className={'w' + (50 + i * 8)} />
                ) : (
                  <span className="mo-txt">
                    {t === 'upsc-omr' ? `(${o}) ` : ''}
                    {sample.opts[i]}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="mini-bar">
            {t === 'nta-cbt' ? (
              <>
                <u className="g">Save &amp; Next</u>
                <u className="w">Clear</u>
                <u className="o">Mark</u>
              </>
            ) : t === 'upsc-omr' ? (
              <>
                <u className="w">Erase</u>
                <u className="m">Next Q →</u>
              </>
            ) : (
              <>
                <u className="v">Mark for Review</u>
                <u className="w">Clear</u>
                <u className="g">Save &amp; Next</u>
              </>
            )}
          </div>
        </div>

        {t === 'upsc-omr' ? (
          <div className="mini-omr">
            {[12, 13, 14, 15, 16, 17].map((n) => (
              <div key={n} className={n === 14 ? 'cur' : ''}>
                <b>{n}</b>
                {letters.map((o, k) => (
                  <i
                    key={o}
                    className={(n === 14 ? pick === k : (n * 3 + k) % 4 === 0 && n !== 15) ? 'fill' : ''}
                  >
                    {o.toUpperCase()}
                  </i>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="mini-pal">
            <div className="mini-ph">{t === 'gate-cbt' ? 'Navigator' : 'Palette'}</div>
            <div className="mini-grid">
              {pal.map((s, i) => (
                <i key={i} className={'pq2 ' + s}>
                  {i + 1}
                </i>
              ))}
            </div>
            {t === 'gate-cbt' && (
              <div className="mini-calc">
                <Calculator size={10} /> sin · cos · log
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function HeroSwitcher({ open }: { open: Open }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    if (hold || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setI((x) => (x + 1) % 4), 6000);
    return () => clearInterval(timer);
  }, [hold]);

  const t = ORDER[i];
  const count = EXAMS.filter((e) => uiThemeOf(e) === t).length;

  return (
    <div
      className="lp-preview"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
    >
      <div className="lp-preview-top">
        <div className="lp-preview-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="lp-preview-tabs" role="tablist" aria-label="Real exam interfaces">
          {ORDER.map((k, j) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={i === j}
              className={i === j ? 'on' : ''}
              onClick={() => {
                setI(j);
                setHold(true);
              }}
            >
              {NAMES[k]}
            </button>
          ))}
        </div>
      </div>

      <div className="lp-preview-stage">
        <MiniUI t={t} live key={t} />
      </div>

      <div className="lp-preview-foot">
        <div className="lp-preview-meta">
          <b>{THEMES[t].org}</b>
          <span>
            {count} exams · {FOR[t]}
          </span>
        </div>
        <button type="button" className="lp-preview-try" onClick={() => open('#/exam/' + TRY[t][0])}>
          {!isSignedIn() && <Lock size={13} />}
          Try {TRY[t][1]} <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

export function HallSection({ open }: { open: Open }) {
  const info: Record<UiTheme, string[]> = {
    'tcs-ion': [
      'Blue iON header, section tabs & timer',
      '5-state palette: answered, marked & unvisited',
      'Question Paper & Instructions pop-ups',
    ],
    'nta-cbt': [
      'Navy & saffron header with candidate strip',
      'Save & Next, Clear, Save & Mark controls',
      'Palette with live status counters',
    ],
    'upsc-omr': [
      'Test-booklet series A–D on warm exam paper',
      'Click an option — the OMR bubble fills live',
      'Negative-marking notice & jump-to-question',
    ],
    'gate-cbt': [
      'Built-in scientific calculator + scratchpad',
      'Clean IIT / IIM-style CBT layout',
      'Section tabs and question navigator',
    ],
  };

  return (
    <section className="lp-sec lp-sec-alt" id="interfaces" aria-labelledby="hall-h">
      <div className="lp-wrap">
        <div className="lp-head rv">
          <span className="lp-eyebrow">Real exam interfaces</span>
          <h2 id="hall-h">Feels like the actual exam hall</h2>
          <p>Every exam opens in the screen you will actually write it on — so test day holds no surprises.</p>
        </div>
        <div className="lp-hall">
          {ORDER.map((t, k) => (
            <article key={t} className="lp-hall-card rv" style={{ transitionDelay: k * 50 + 'ms' }}>
              <MiniUI t={t} compact />
              <div className="lp-hall-txt">
                <h3>{FULL_NAMES[t]}</h3>
                <div className="lp-hall-for">{FOR[t]}</div>
                <ul>
                  {info[t].map((x) => (
                    <li key={x}>
                      <Check size={14} />
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
                <button type="button" className="lp-link" onClick={() => open('#/exam/' + TRY[t][0])}>
                  {!isSignedIn() && <Lock size={13} />}
                  Take a {TRY[t][1]} mock <ArrowRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const GROUPS: { id: string; label: string; match: (e: (typeof EXAMS)[number]) => boolean; cat: string }[] = [
  { id: 'police', label: 'Police & Defence', match: (e) => e.cat === 'Police' || /^(cds|nda|afcat|agniveer|upsc-capf)/.test(e.id), cat: 'Police' },
  { id: 'banking', label: 'Banking', match: (e) => e.cat === 'Banking' || e.cat === 'Insurance', cat: 'Banking' },
  { id: 'ssc', label: 'SSC', match: (e) => e.cat === 'SSC', cat: 'SSC' },
  { id: 'rail', label: 'Railways', match: (e) => e.cat === 'Railways', cat: 'Railways' },
  { id: 'psc', label: 'State PSC & UPSC', match: (e) => e.cat === 'State PSC' || /^upsc-(cse|csat)/.test(e.id), cat: 'State PSC' },
  { id: 'prof', label: 'JEE, NEET, GATE & MBA', match: (e) => ['Engineering Entrance', 'Medical Entrance', 'MBA & Law', 'GATE & Engineering'].includes(e.cat), cat: 'Engineering Entrance' },
];

const negTxt = (n: number) => (n === 0 ? 'No negative' : Math.abs(n - 1 / 3) < 1e-6 ? '−1/3' : '−' + Math.round(n * 100) / 100);

export function CatalogExplorer({ open }: { open: Open }) {
  const [g, setG] = useState('police');
  const grp = GROUPS.find((x) => x.id === g)!;
  const list = useMemo(() => {
    const all = EXAMS.filter(grp.match);
    const rank = (e: (typeof EXAMS)[number]) => (g === 'police' && e.cat === 'Police' ? 0 : 1) * 2 + (e.popular ? 0 : 1);
    return all.sort((a, b) => rank(a) - rank(b));
  }, [g, grp]);

  return (
    <section className="lp-sec" id="exams" aria-labelledby="cat-h">
      <div className="lp-wrap">
        <div className="lp-head rv">
          <span className="lp-eyebrow">{EXAMS.length} exam papers</span>
          <h2 id="cat-h">Complete Indian exam catalog</h2>
          <p>Pick a category to see each exam&apos;s real question count, duration, negative marking, and interface.</p>
        </div>

        <div className="lp-xtabs" role="tablist" aria-label="Exam categories">
          {GROUPS.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={g === x.id}
              className={g === x.id ? 'on' : ''}
              onClick={() => setG(x.id)}
            >
              {x.label}
              <small>{EXAMS.filter(x.match).length}</small>
            </button>
          ))}
        </div>

        <div className="lp-xgrid">
          {list.slice(0, 9).map((e) => (
            <article key={e.id} className="lp-xcard">
              <button type="button" onClick={() => open('#/exam/' + e.id)}>
                <div className="lp-xtop">
                  <span className={'ui-badge badge ui-' + uiThemeOf(e)}>{themeBadge(e)}</span>
                  {e.popular && <span className="lp-hot">Popular</span>}
                </div>
                <h3>{e.short}</h3>
                <p>{e.name}</p>
                <div className="lp-xmeta">
                  <span>{totalQs(e)} Qs</span>
                  <span>{e.minutes} min</span>
                  <span>{negTxt(e.sections[0].neg)}</span>
                </div>
              </button>
            </article>
          ))}
        </div>

        <div className="lp-center">
          <button
            type="button"
            className="lp-btn lp-btn-outline"
            onClick={() => open('#/exams?cat=' + encodeURIComponent(grp.cat))}
          >
            See all {list.length} in {grp.label} <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}

export function AiBento({ open }: { open: Open }) {
  const items: { icon: JSX.Element; title: string; text: string; to: string; big?: boolean }[] = [
    {
      icon: <Sparkles size={18} />,
      title: 'Gemini AI Tutor',
      text: 'Stuck on a question? Get clear step-by-step explanations in English, తెలుగు or हिन्दी.',
      to: '#/tutor',
      big: true,
    },
    {
      icon: <Brain size={18} />,
      title: 'Mistake Coach',
      text: 'Finds the patterns behind your wrong answers and shows which topic to fix first.',
      to: '#/analytics',
    },
    {
      icon: <Camera size={18} />,
      title: 'Photo Doubt Solver',
      text: 'Snap or paste any question — see every solving method, with the fastest marked.',
      to: '#/doubt',
    },
    {
      icon: <Trophy size={18} />,
      title: 'Live Peer Rank',
      text: 'Compare your percentile and leaderboard score with aspirants taking the same exam.',
      to: '#/challenges',
    },
    {
      icon: <Layers size={18} />,
      title: 'Spaced-Repetition Flashcards',
      text: 'Your wrong answers become SM-2 flashcards, scheduled right before you forget.',
      to: '#/flashcards',
    },
  ];

  return (
    <section className="lp-sec" id="ai" aria-labelledby="ai-h">
      <div className="lp-wrap">
        <div className="lp-head rv">
          <span className="lp-eyebrow">AI learning engine</span>
          <h2 id="ai-h">Practice that adapts to your weak spots</h2>
          <p>Every mock feeds into AI diagnostics, doubt solving, and revision tools — included free.</p>
        </div>
        <div className="lp-bento">
          {items.map((x, k) => (
            <article
              key={x.title}
              className={'lp-bcard rv' + (x.big ? ' big' : '')}
              style={{ transitionDelay: k * 45 + 'ms' }}
            >
              <span className="lp-bic">{x.icon}</span>
              <h3>{x.title}</h3>
              <p>{x.text}</p>
              {x.big && (
                <div className="lp-langs">
                  <Languages size={14} />
                  {['English', 'తెలుగు', 'हिन्दी'].map((l) => (
                    <b key={l}>{l}</b>
                  ))}
                </div>
              )}
              <button type="button" className="lp-link" onClick={() => open(x.to)}>
                Explore <ArrowRight size={14} />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

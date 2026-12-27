import { useEffect, useMemo, useState } from 'react';
import { isSignedIn } from '../ui/Gate';
import {
  Lock,
  ArrowRight,
  Calculator,
  Check,
  ChevronRight,
} from 'lucide-react';
import { EXAMS, totalQs } from '../exams';
import StatePicker from '../ui/StatePicker';
import { sortForState, useStateChoice } from '../states';
import { uiThemeOf, themeBadge, THEMES, type UiTheme } from '../uiTheme';
import { recordVisit } from '../recent';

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
const BADGE_STYLE: Record<UiTheme, { tag: string; bg: string; color: string }> = {
  'tcs-ion': { tag: 'iON', bg: '#eff6ff', color: '#1d4ed8' },
  'nta-cbt': { tag: 'NTA', bg: '#fff7ed', color: '#c2410c' },
  'upsc-omr': { tag: 'OMR', bg: '#fefce8', color: '#854d0e' },
  'gate-cbt': { tag: 'CBT', bg: '#f5f3ff', color: '#6d28d9' },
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

/** Interactive realistic preview of each real exam screen used in the Hero. */
export function MiniUI({ t, live }: { t: UiTheme; live?: boolean }) {
  const sample = SAMPLES[t];
  const [pick, setPick] = useState(sample.defaultPick);
  const pal = Array.from(
    { length: 20 },
    (_, i) => (['an', 'na', 'nv', 'mk', 'am'] as const)[[0, 1, 2, 0, 3, 4, 2, 1, 0, 2][i % 10]],
  );
  const letters = ['a', 'b', 'c', 'd'];

  return (
    <div className={'mini mini-' + t} aria-hidden={!live}>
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
          <p className="mini-qtext">{sample.q}</p>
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
                <span className="mo-txt">
                  {t === 'upsc-omr' ? `(${o}) ` : ''}
                  {sample.opts[i]}
                </span>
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
        <button
          type="button"
          className="lp-preview-try"
          onClick={() => {
            recordVisit(TRY[t][1], '#/exam/' + TRY[t][0], FULL_NAMES[t]);
            open('#/exam/' + TRY[t][0]);
          }}
        >
          {!isSignedIn() && <Lock size={13} />}
          Try {TRY[t][1]} <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

/** Clean, compact 4-interface spec strip (replaces the repetitive skeleton-line cards). */
export function HallSection({ open }: { open: Open }) {
  const info: Record<UiTheme, string[]> = {
    'tcs-ion': [
      'Blue iON header, section tabs & 5-state palette',
      'Question Paper & Instructions pop-ups',
    ],
    'nta-cbt': [
      'Save & Next, Clear, Save & Mark controls',
      'Live status counters & candidate strip',
    ],
    'upsc-omr': [
      'Test-booklet series A–D on warm exam paper',
      'Live OMR bubble filling & jump-to-question',
    ],
    'gate-cbt': [
      'Built-in scientific calculator + scratchpad',
      'IIT / IIM-style CBT layout & navigator',
    ],
  };

  return (
    <section className="lp-sec lp-sec-alt" id="interfaces" aria-labelledby="hall-h">
      <div className="lp-wrap">
        <div className="lp-head rv">
          <span className="lp-eyebrow">Real exam interfaces</span>
          <h2 id="hall-h">Four authentic exam-hall screens</h2>
          <p>Every exam opens in the exact layout you will write it on — try all four live in the preview above.</p>
        </div>
        <div className="lp-hall-compact">
          {ORDER.map((t, k) => {
            const count = EXAMS.filter((e) => uiThemeOf(e) === t).length;
            const bs = BADGE_STYLE[t];
            return (
              <article key={t} className="lp-hall-spec rv" style={{ transitionDelay: k * 45 + 'ms' }}>
                <div className="lp-hall-spec-top">
                  <span className="lp-hall-badge" style={{ background: bs.bg, color: bs.color }}>
                    {bs.tag}
                  </span>
                  <span className="lp-hall-cnt">{count} exams</span>
                </div>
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
                <button
                  type="button"
                  className="lp-link"
                  onClick={() => {
                    recordVisit(TRY[t][1], '#/exam/' + TRY[t][0], FULL_NAMES[t]);
                    open('#/exam/' + TRY[t][0]);
                  }}
                >
                  {!isSignedIn() && <Lock size={13} />}
                  Try {TRY[t][1]} <ArrowRight size={14} />
                </button>
              </article>
            );
          })}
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

export function CatalogExplorer({ open }: { open: Open }) {
  const [g, setG] = useState('police');
  const cur = GROUPS.find((x) => x.id === g) || GROUPS[0];
  const [st] = useStateChoice();
  const all = useMemo(() => sortForState(EXAMS.filter(cur.match), st), [cur, st]);
  const list = all.slice(0, 8);

  return (
    <section className="lp-sec" id="exams" aria-labelledby="cat-h">
      <div className="lp-wrap">
        <div className="lp-head rv">
          <span className="lp-eyebrow">Exam catalog</span>
          <h2 id="cat-h">{EXAMS.length}+ Indian exams, ready to practise</h2>
          <p>Fresh papers generated to each exam&apos;s real pattern, negative marking, and screen layout.</p>
        </div>

        <div className="rv"><StatePicker variant="landing" /></div>

        <div className="lp-cat-tabs" role="tablist" aria-label="Exam categories">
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
              <span>{EXAMS.filter(x.match).length}</span>
            </button>
          ))}
        </div>

        <div className="lp-cat-grid">
          {list.map((e) => {
            const th = uiThemeOf(e); const bs = BADGE_STYLE[th]; const label = themeBadge(e);
            return (
              <button
                key={e.id}
                type="button"
                className="lp-exam-card"
                onClick={() => {
                  recordVisit(e.name, '#/exam/' + e.id, `${totalQs(e)} Qs · ${e.minutes} min`);
                  open('#/exam/' + e.id);
                }}
              >
                <div className="lp-exam-top">
                  <span className="lp-exam-ui" style={{ color: bs.color, background: bs.bg }}>
                    {label}
                  </span>
                  <ChevronRight size={16} className="lp-exam-arr" />
                </div>
                <h3>{e.name}</h3>
                <div className="lp-exam-meta">
                  <span>{totalQs(e)} Qs</span>
                  <span>·</span>
                  <span>{e.minutes} min</span>
                  <span>·</span>
                  <span>{e.sections.length} {e.sections.length === 1 ? 'section' : 'sections'}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lp-cat-foot">
          <button type="button" className="lp-btn lp-btn-outline" onClick={() => open('#/exams?cat=' + encodeURIComponent(cur.cat))}>
            Browse all {all.length} {cur.label} exams <ArrowRight size={15} />
          </button>
          <button type="button" className="lp-link" onClick={() => open('#/exams')}>
            View full {EXAMS.length}-exam catalog <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}

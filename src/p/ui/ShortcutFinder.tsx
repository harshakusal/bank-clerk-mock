import { useMemo, useState } from 'react';
import { Zap, Search, Sparkles, ArrowRight, Clock, Calculator, X } from 'lucide-react';
import { SHORTCUT_TOPICS, searchShortcuts, tryInstantCalc } from '../shortcuts';

const SAMPLE_QUERIES = [
  '20% and 10% successive discount',
  'train 180m crosses platform',
  'A in 12 days B in 15 days work',
  'CI SI difference 2 years',
  'all pens are books syllogism',
  'neither nor grammar',
];

export default function ShortcutFinder({
  variant = 'landing',
  onAskAI,
}: {
  variant?: 'landing' | 'dashboard';
  onAskAI?: (query: string) => void;
}) {
  const [topicId, setTopicId] = useState<string>('percentages');
  const [query, setQuery] = useState('');

  const results = useMemo(() => searchShortcuts(query, query.trim() ? null : topicId), [query, topicId]);
  const calc = useMemo(() => tryInstantCalc(query), [query]);

  const isDash = variant === 'dashboard';

  return (
    <div
      className={isDash ? 'card sf-dash' : 'lp-sf'}
      data-shortcut-finder
      aria-labelledby={isDash ? 'sf-dash-h' : 'sf-lp-h'}
    >
      <div className={isDash ? 'sf-head' : 'lp-sf-head'}>
        <div>
          <span className={isDash ? 'sf-badge' : 'lp-sf-badge'}>
            <Zap size={13} aria-hidden="true" />
            Shortcut Finder · Free, no sign-up
          </span>
          <h2 id={isDash ? 'sf-dash-h' : 'sf-lp-h'}>
            Find the fastest method for any exam problem
          </h2>
          <p>
            Pick a topic or type your problem — get the exam-hall shortcut, formula, and worked example instantly.
          </p>
        </div>
      </div>

      <div className={isDash ? 'sf-search' : 'lp-sf-search'}>
        <Search size={17} className="sf-search-ic" aria-hidden="true" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type a topic or problem — e.g. 20% and 10% discount, train speed, 12 days & 15 days"
          aria-label="Search for a shortcut or type a problem"
        />
        {query && (
          <button
            type="button"
            className="sf-clear"
            aria-label="Clear search"
            onClick={() => setQuery('')}
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="sf-examples" aria-label="Try an example query">
        <span>Try:</span>
        {SAMPLE_QUERIES.map((sq) => (
          <button
            key={sq}
            type="button"
            onClick={() => setQuery(sq)}
          >
            {sq}
          </button>
        ))}
      </div>

      <div className="sf-topics" role="tablist" aria-label="Shortcut topics">
        {SHORTCUT_TOPICS.map((t) => {
          const active = !query.trim() && topicId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? 'on' : ''}
              onClick={() => {
                setQuery('');
                setTopicId(t.id);
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {calc && (
        <div className="sf-calc" role="status" aria-live="polite">
          <span className="sf-calc-ic" aria-hidden="true">
            <Calculator size={16} />
          </span>
          <div>
            <small>{calc.label}</small>
            <strong>{calc.answer}</strong>
            <span>{calc.detail}</span>
          </div>
        </div>
      )}

      {results.length > 0 ? (
        <div className="sf-results">
          {results.map((item) => (
            <article key={item.id} className="sf-card">
              <div className="sf-card-top">
                <span className="sf-cat">{item.category} · {item.topic}</span>
                <span className="sf-time">
                  <Clock size={12} aria-hidden="true" /> {item.timeSaved}
                </span>
              </div>
              <h3>{item.title}</h3>
              <p className="sf-when">{item.whenToUse}</p>

              <div className="sf-formula">
                <span>Fastest formula / rule</span>
                <code>{item.formula}</code>
              </div>

              <ol className="sf-steps">
                {item.steps.map((st, idx) => (
                  <li key={idx}>{st}</li>
                ))}
              </ol>

              <div className="sf-ex">
                <div className="sf-ex-q">
                  <b>Worked example:</b> {item.exampleQ}
                </div>
                <div className="sf-ex-a">
                  <Zap size={14} aria-hidden="true" />
                  <span>
                    <b>Shortcut:</b> {item.exampleFast}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="sf-empty">
          <p>
            No exact built-in shortcut matched <b>&ldquo;{query}&rdquo;</b> — ask our free AI Doubt Solver for the 30-second shortcut and full steps for your exact problem.
          </p>
        </div>
      )}

      {onAskAI && (
        <div className="sf-foot">
          <span className="sf-foot-txt">
            Have a specific textbook or PYQ problem? Get a custom 30-second shortcut from our AI Doubt Solver.
          </span>
          <button
            type="button"
            className={isDash ? 'btn btn-primary btn-sm' : 'lp-link'}
            onClick={() => onAskAI(query.trim())}
          >
            <Sparkles size={14} aria-hidden="true" />
            {query.trim() ? 'Solve this exact problem with AI' : 'Open AI Doubt Solver'} <ArrowRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

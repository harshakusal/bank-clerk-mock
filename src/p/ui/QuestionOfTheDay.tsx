import { useMemo, useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Languages,
  Flame,
  RotateCw,
} from 'lucide-react';
import { getDailyQuestion, loadQotd, saveQotdAnswer, qotdStats } from '../qotd';
import { todayKey } from '../store';

const LETTERS = ['A', 'B', 'C', 'D'];
const MAX_DAILY = 5;

export default function QuestionOfTheDay({
  variant = 'landing',
  onOpenSprint,
  onSolved,
}: {
  variant?: 'landing' | 'dashboard';
  onOpenSprint?: (sprintId: string) => void;
  onSolved?: () => void;
}) {
  const tk = todayKey();
  const [offset, setOffset] = useState(0);
  const [lang, setLang] = useState<'en' | 'te'>('en');
  const [rec, setRec] = useState(() => loadQotd());

  const q = useMemo(() => getDailyQuestion(tk, offset), [tk, offset]);
  const saved = useMemo(
    () => (rec.byDate[tk] || []).find((x) => x.id === q.id) || null,
    [rec, tk, q.id],
  );
  const stats = useMemo(() => qotdStats(rec, tk), [rec, tk]);

  const showTe = lang === 'te' && q.telugu !== null;
  const displayQ = showTe && q.telugu ? q.telugu.q : q.q;
  const displayOpts = showTe && q.telugu ? q.telugu.opts : q.opts;

  const pickOption = (idx: number) => {
    if (saved) return;
    const next = saveQotdAnswer(q.id, idx, idx === q.answer, tk);
    setRec(next);
    onSolved?.();
  };

  const nextQuestion = () => {
    setOffset((o) => (o + 1) % MAX_DAILY);
    setLang('en');
  };

  const isDash = variant === 'dashboard';

  return (
    <div
      className={isDash ? 'card qotd-dash' : 'lp-qotd'}
      data-qotd
      aria-labelledby={isDash ? 'qotd-dash-h' : 'qotd-lp-h'}
    >
      <div className={isDash ? 'qotd-head' : 'lp-qotd-head'}>
        <div className={isDash ? 'qotd-title-wrap' : 'lp-qotd-title-wrap'}>
          <span className={isDash ? 'qotd-badge' : 'lp-qotd-badge'}>
            <Sparkles size={13} aria-hidden="true" />
            {offset === 0 ? 'Question of the Day' : `Bonus Question #${offset + 1}`}
          </span>
          <span className={isDash ? 'qotd-meta' : 'lp-qotd-meta'}>
            {q.topic} · {q.examHint}
          </span>
        </div>

        <div className={isDash ? 'qotd-tools' : 'lp-qotd-tools'}>
          {stats.streakDays > 0 && (
            <span className={isDash ? 'qotd-streak' : 'lp-qotd-streak'} title="Daily QOTD streak">
              <Flame size={13} aria-hidden="true" />
              {stats.streakDays}d streak
            </span>
          )}
          {q.telugu && (
            <button
              type="button"
              className={isDash ? 'qotd-lang' : 'lp-qotd-lang'}
              onClick={() => setLang((l) => (l === 'en' ? 'te' : 'en'))}
              aria-label={showTe ? 'Switch question to English' : 'Switch question to Telugu'}
            >
              <Languages size={13} aria-hidden="true" />
              {showTe ? 'English' : 'తెలుగు'}
            </button>
          )}
        </div>
      </div>

      <h3 id={isDash ? 'qotd-dash-h' : 'qotd-lp-h'} className={isDash ? 'qotd-q' : 'lp-qotd-q'}>
        {displayQ}
      </h3>

      <div className={isDash ? 'qotd-opts' : 'lp-qotd-opts'} role="group" aria-label="Answer options">
        {displayOpts.map((opt, idx) => {
          const isPicked = saved?.picked === idx;
          const isCorrect = idx === q.answer;
          let stateCls = '';
          if (saved) {
            if (isCorrect) stateCls = ' is-correct';
            else if (isPicked) stateCls = ' is-wrong';
            else stateCls = ' is-dim';
          }
          return (
            <button
              key={idx}
              type="button"
              className={(isDash ? 'qotd-opt' : 'lp-qotd-opt') + stateCls}
              onClick={() => pickOption(idx)}
              disabled={Boolean(saved)}
              aria-pressed={isPicked}
            >
              <span className={isDash ? 'qotd-let' : 'lp-qotd-let'}>{LETTERS[idx]}</span>
              <span className={isDash ? 'qotd-otxt' : 'lp-qotd-otxt'}>{opt}</span>
              {saved && isCorrect && <CheckCircle2 size={16} className="qotd-ic-ok" aria-hidden="true" />}
              {saved && isPicked && !isCorrect && <XCircle size={16} className="qotd-ic-no" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {saved ? (
          <div className={(isDash ? 'qotd-exp' : 'lp-qotd-exp') + (saved.correct ? ' ok' : ' no')}>
            <div className="qotd-exp-top">
              <strong>
                {saved.correct ? 'Correct!' : `Not quite — Answer: (${LETTERS[q.answer]})`}
              </strong>
              <span>
                Today: {stats.correctToday}/{stats.solvedToday} right
              </span>
            </div>
            <p>{q.exp}</p>
            <div className={isDash ? 'qotd-actions' : 'lp-qotd-actions'}>
              <button
                type="button"
                className={isDash ? 'btn btn-sm' : 'lp-btn lp-btn-sm lp-btn-outline'}
                onClick={nextQuestion}
              >
                <RotateCw size={13} aria-hidden="true" />
                {offset + 1 < MAX_DAILY ? 'Try another question' : 'Back to today’s Q1'}
              </button>
              {onOpenSprint && (
                <button
                  type="button"
                  className={isDash ? 'btn btn-primary btn-sm' : 'lp-link'}
                  onClick={() => onOpenSprint(q.sprintId)}
                >
                  Take 10-min {q.sprintId === 'apgk' ? 'AP Police GK' : 'GA'} sprint <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className={isDash ? 'qotd-hint' : 'lp-qotd-hint'}>
            <span>Tap an option to check your answer instantly — no sign-up needed.</span>
            <button
              type="button"
              className="qotd-skip"
              onClick={nextQuestion}
            >
              Skip <ArrowRight size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

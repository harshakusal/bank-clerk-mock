import { ArrowRight, RotateCcw, Clock } from 'lucide-react';
import { getContinueItem } from '../recent';

export default function ContinueCard({
  variant = 'landing',
  uid,
  tick = 0,
  onOpen,
}: {
  variant?: 'landing' | 'dashboard';
  uid?: string;
  tick?: number;
  onOpen: (hash: string) => void;
}) {
  // tick triggers re-evaluation when state changes
  void tick;
  const item = getContinueItem(uid);
  if (!item) return null;

  if (variant === 'landing') {
    return (
      <div className="lp-continue" data-continue-card role="region" aria-label="Continue where you left off">
        <div className="lp-continue-left">
          <span className="lp-continue-ic" aria-hidden="true">
            {item.kind === 'inprogress' ? <RotateCcw size={15} /> : <Clock size={15} />}
          </span>
          <div className="lp-continue-txt">
            <span className="lp-continue-lbl">Continue where you left off</span>
            <strong>{item.title}</strong>
            <small>{item.subtitle}</small>
          </div>
        </div>
        <button
          type="button"
          className="lp-btn lp-btn-sm lp-btn-primary"
          onClick={() => onOpen(item.hash)}
        >
          {item.cta} <ArrowRight size={14} />
        </button>
      </div>
    );
  }

  return (
    <div className="card row between wrap cont-dash" data-continue-card>
      <div className="row" style={{ gap: 12 }}>
        <span className="cont-ic" aria-hidden="true">
          {item.kind === 'inprogress' ? <RotateCcw size={18} /> : <Clock size={18} />}
        </span>
        <div>
          <div className="tiny muted bold" style={{ textTransform: 'uppercase', letterSpacing: '.06em' }}>
            Continue where you left off
          </div>
          <div className="bold">{item.title}</div>
          <div className="small muted">{item.subtitle}</div>
        </div>
      </div>
      <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpen(item.hash)}>
        {item.cta} <ArrowRight size={14} />
      </button>
    </div>
  );
}

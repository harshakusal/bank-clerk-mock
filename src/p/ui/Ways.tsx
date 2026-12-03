import { useState } from 'react';
import { Zap, Timer, Sparkles, ListChecks, Gauge, CheckCheck, Shapes, Scale } from 'lucide-react';
import { KIND_LABEL, KIND_COLOR, fmtSecs, type Way, type WayKind } from '../methods';

const KIND_ICON: Record<WayKind, typeof Zap> = { standard: ListChecks, shortcut: Zap, elimination: Scale, check: CheckCheck, visual: Shapes };

/** "N ways to solve" — one tab per method, the fastest badged, steps in simple numbered lines. */
export default function Ways({ ways, title = 'ways to solve', aiHref, startFastest }: { ways: Way[]; title?: string; aiHref?: string; startFastest?: boolean }) {
  const [i, setI] = useState(() => (startFastest ? Math.max(0, ways.findIndex((w) => w.fastest)) : 0)); const w = ways[Math.min(i, ways.length - 1)];
  if (!w) return null; const Ic = KIND_ICON[w.kind];
  return (
    <div className="ways">
      <div className="ways-head"><b>{ways.length} {ways.length === 1 ? title.replace('ways', 'way') : title}</b>{ways.length > 1 && <span className="tiny muted">Tap a method</span>}</div>
      {ways.length > 1 && <div className="ways-tabs" role="tablist">{ways.map((x, k) => { const C = KIND_ICON[x.kind]; return (
        <button key={k} role="tab" aria-selected={k === i} className={'ways-tab' + (k === i ? ' on' : '')} style={{ ['--k' as string]: KIND_COLOR[x.kind] }} onClick={() => setI(k)}>
          <C size={14} /><span>{x.name}</span>{x.fastest && <i className="ways-fast"><Zap size={11} />Fastest</i>}
        </button>); })}</div>}
      <div className="ways-body" style={{ ['--k' as string]: KIND_COLOR[w.kind] }}>
        <div className="ways-meta"><span className="ways-kind"><Ic size={14} />{KIND_LABEL[w.kind]}</span><span className="badge"><Timer size={11} />{fmtSecs(w.secs)}</span>{w.fastest && <span className="badge b-ok"><Gauge size={11} />Fastest way</span>}</div>
        {w.steps.length > 1 ? <ol>{w.steps.map((s, k) => <li key={k}>{s}</li>)}</ol> : <p className="m0">{w.steps[0]}</p>}
      </div>
      {aiHref && <a className="ways-ai" href={aiHref} target="_blank" rel="noopener"><Sparkles size={14} />More ways with AI</a>}
    </div>
  );
}

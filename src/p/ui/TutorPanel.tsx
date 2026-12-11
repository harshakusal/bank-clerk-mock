import { useEffect, useState } from 'react';
import { Zap, ListOrdered, AlertTriangle, Lightbulb, Sparkles, RotateCw } from 'lucide-react';
import type { Q } from '../core';
import { aiExplain, prefLang, setPrefLang, type Explain, type Lang } from '../cloud';
import LangSwitch from './LangSwitch';

type Tab = 'short' | 'steps' | 'trap';
/** One-tap AI tutor for a question: Shortcut vs Step-by-step, in English / Telugu / Hindi. Answers are cached on the server, so popular questions open instantly. */
export default function TutorPanel({ q, onClose }: { q: Q; onClose?: () => void }) {
  const [lang, setLang] = useState<Lang>(prefLang()); const [tab, setTab] = useState<Tab>('short');
  const [data, setData] = useState<Record<string, Explain>>({}); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const cur = data[lang];
  async function load(l: Lang) {
    if (data[l]) return; setBusy(true); setErr('');
    try { const r = await aiExplain(q, l); setData((d) => ({ ...d, [l]: r })); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  useEffect(() => { void load(lang); }, [lang]); // eslint-disable-line
  const pick = (l: Lang) => { setLang(l); setPrefLang(l); };
  return (
    <div className="tutor-panel fade" lang={lang}>
      <div className="row between wrap" style={{ gap: 8 }}>
        <div className="bold row" style={{ gap: 6 }}><Sparkles size={16} color="var(--primary)" />AI Tutor</div>
        <LangSwitch value={lang} onChange={pick} compact />
      </div>
      <div className="tabs mt12 tutor-tabs" role="tablist">
        <button role="tab" className={tab === 'short' ? 'on' : ''} onClick={() => setTab('short')}><Zap size={14} />Shortcut</button>
        <button role="tab" className={tab === 'steps' ? 'on' : ''} onClick={() => setTab('steps')}><ListOrdered size={14} />Step-by-step</button>
        <button role="tab" className={tab === 'trap' ? 'on' : ''} onClick={() => setTab('trap')}><AlertTriangle size={14} />Trap & rule</button>
      </div>
      <div className="tutor-body mt12">
        {busy && !cur && <div className="row muted small"><div className="spinner" style={{ width: 18, height: 18 }} />Your tutor is thinking…</div>}
        {err && !cur && <div className="note warn small"><AlertTriangle size={16} /><div>{err} <button className="btn btn-sm btn-ghost" onClick={() => void load(lang)}><RotateCw size={13} />Retry</button></div></div>}
        {cur && tab === 'short' && <div className="tutor-short"><Zap size={18} color="#f59e0b" /><div>{cur.shortcut_trick || 'No shortcut needed — use the steps.'}</div></div>}
        {cur && tab === 'steps' && <ol className="tutor-steps">{cur.step_by_step.map((s, i) => <li key={i}>{s}</li>)}</ol>}
        {cur && tab === 'trap' && <div className="stack" style={{ gap: 8 }}>{cur.common_trap && <div className="note warn small"><AlertTriangle size={16} /><div><b>Common trap:</b> {cur.common_trap}</div></div>}{cur.takeaway && <div className="note ok small"><Lightbulb size={16} /><div><b>Remember:</b> {cur.takeaway}</div></div>}</div>}
      </div>
      {cur && <div className="row between wrap tiny muted mt12" style={{ gap: 6 }}><span>{cur.cached ? 'Saved answer · free, no AI use' : `AI helps today: ${cur.quota.used}/${cur.quota.limit}`}</span>{onClose && <button className="btn btn-sm btn-ghost" onClick={onClose}>Close</button>}</div>}
    </div>
  );
}

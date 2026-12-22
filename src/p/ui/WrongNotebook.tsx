import { useEffect, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '../ctx';
import { requireAccount } from './Gate';
import { clearWrong, loadWrong, wrongPaper } from '../wrongq';

/** Dashboard card: saved wrong/skipped questions with a one-tap drill. Hidden when the notebook is empty. */
export default function WrongNotebook({ tick }: { tick?: number }) {
  const { user, startPaper } = useApp();
  const [items, setItems] = useState(() => loadWrong(user.id));
  useEffect(() => { const f = () => setItems(loadWrong(user.id)); f(); addEventListener('pn-wrong', f); addEventListener('storage', f); return () => { removeEventListener('pn-wrong', f); removeEventListener('storage', f); }; }, [user.id, tick]);
  if (!items.length) return null;
  const wrong = items.filter((x) => x.status === 'wrong').length;
  const start = () => { if (!requireAccount('Re-attempting wrong questions')) return; startPaper(wrongPaper(items.map((x) => x.q), 'Re-Attempt Wrong Questions')); };
  return (
    <div className="card row between wrap wrong-nb" data-wrong-notebook style={{ gap: 12, borderColor: 'color-mix(in srgb, #ef4444 35%, transparent)' }}>
      <div className="row" style={{ gap: 12, minWidth: 0 }}>
        <div className="cutoff-ic" style={{ background: '#ef4444' }}><RotateCcw size={20} color="#fff" /></div>
        <div style={{ minWidth: 0 }}>
          <div className="bold">My Wrong Questions · {items.length}</div>
          <div className="small muted">{wrong} wrong · {items.length - wrong} skipped in your recent tests. Re-attempt them until you get them right.</div>
        </div>
      </div>
      <div className="row wrap" style={{ gap: 8 }}>
        <button className="btn btn-primary" onClick={start} data-reattempt-saved><RotateCcw size={15} />Re-Attempt Wrong Questions ({items.length})</button>
        <button className="btn btn-ghost btn-sm" onClick={() => { if (confirm('Clear your saved wrong questions?')) clearWrong(user.id); }} aria-label="Clear saved wrong questions"><Trash2 size={15} /></button>
      </div>
    </div>
  );
}

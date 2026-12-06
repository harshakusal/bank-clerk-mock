import { useEffect, useState } from 'react';
import { Bookmark, Play, Trash2 } from 'lucide-react';
import { useApp } from '../ctx';
import { loadBookmarks, toggleBookmark } from '../store';
import { subjectName } from '../bank';
import { Empty } from '../ui/kit';
import { QBody, Solution } from '../ui/Solution';
import { useLaunch } from '../launch';

export default function Revision() {
  const { user } = useApp(); const { launch, busy } = useLaunch(); const [list, setList] = useState(() => loadBookmarks(user.id)); const [open, setOpen] = useState<string | null>(null); const [sub, setSub] = useState('');
  useEffect(() => { const f = () => setList(loadBookmarks(user.id)); addEventListener('lp-bm', f); return () => removeEventListener('lp-bm', f); }, [user.id]);
  const subjects = Array.from(new Set(list.map((q) => q.subject))); const shown = list.filter((q) => !sub || q.subject === sub);
  const practise = () => launch({ title: 'Revision list practice', kind: 'practice', key: 'rev:list', level: 'Moderate', minutes: 0, sectional: false, practice: true, sections: [{ name: 'Revision list', count: Math.min(shown.length, 30), from: [], pos: 1, neg: 0, extra: shown.slice(0, 30) }] });
  return (
    <div className="stack">
      <div className="page-head"><div><h1>Revision list</h1><p className="muted mt8">Questions you saved with the bookmark button. They stay on this device only.</p></div>
        {list.length > 0 && <button className="btn btn-primary" disabled={busy} onClick={practise}><Play size={16} />Practise {Math.min(shown.length, 30)} saved</button>}</div>
      {list.length === 0 ? <div className="card"><Empty icon={<Bookmark size={20} />} title="Nothing saved yet" text="Tap the bookmark icon on any question in practice mode or in your test solutions. They will show up here for quick revision." action={<a className="btn btn-primary btn-sm" href="#/exams">Find a test</a>} /></div> : <>
        {subjects.length > 1 && <div className="row wrap"><span className={'chip' + (!sub ? ' on' : '')} onClick={() => setSub('')}>All · {list.length}</span>{subjects.map((s) => <span key={s} className={'chip' + (sub === s ? ' on' : '')} onClick={() => setSub(s)}>{subjectName(s)} · {list.filter((q) => q.subject === s).length}</span>)}</div>}
        <div className="col" style={{ gap: 12 }}>{shown.map((q) => (
          <div key={q.id} className="qcard">
            <div className="row between wrap mb8"><div className="row wrap"><span className="badge b-pri">{q.topic}</span><span className="badge">{subjectName(q.subject)}</span></div>
              <button className="btn btn-ghost btn-sm" onClick={() => toggleBookmark(user.id, q)} aria-label="Remove from revision list"><Trash2 size={14} />Remove</button></div>
            <QBody q={q} compact />
            <div className="opts mt12">{q.opts.map((o, i) => <div key={i} className={'opt' + (open === q.id && i === q.ans ? ' right' : '')}><span className="k">{'ABCDE'[i]}</span><span style={{ whiteSpace: 'pre-wrap' }}>{o}</span></div>)}</div>
            <button className="btn btn-soft btn-sm mt12" onClick={() => setOpen(open === q.id ? null : q.id)}>{open === q.id ? 'Hide answer' : 'Show answer & solution'}</button>
            {open === q.id && <div className="mt12"><Solution q={q} user={null} /></div>}
          </div>))}</div>
      </>}
    </div>
  );
}

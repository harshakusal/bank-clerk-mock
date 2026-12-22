import { useEffect, useState } from 'react';
import { Bookmark, Play, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../ctx';
import { BM_EVENT, loadBookmarks, removeBookmark } from '../bookmarks';
import { wrongPaper } from '../wrongq';
import { requireAccount } from './Gate';
import { subjectName } from '../bank';

/** Dashboard card next to "My Wrong Questions": saved bookmarks with quick review/remove and a focused practice drill. */
export default function SavedBookmarks({ tick }: { tick?: number }) {
  const { user, startPaper } = useApp();
  const [list, setList] = useState(() => loadBookmarks(user.id)); const [open, setOpen] = useState(false); const [show, setShow] = useState<string | null>(null);
  useEffect(() => { const f = () => setList(loadBookmarks(user.id)); f(); addEventListener(BM_EVENT, f); addEventListener('storage', f); return () => { removeEventListener(BM_EVENT, f); removeEventListener('storage', f); }; }, [user.id, tick]);
  const practice = () => { if (!list.length || !requireAccount('Practising bookmarked questions')) return; startPaper({ ...wrongPaper(list, 'Practice Bookmarked Questions'), key: 'bookmarks', sections: [{ name: 'Saved bookmarks', start: 0, end: list.length, pos: 1, neg: 0 }] }); };
  return (
    <div className="card saved-bm" data-saved-bookmarks>
      <div className="row between wrap" style={{ gap: 12 }}>
        <div className="row" style={{ gap: 12, minWidth: 0 }}>
          <div className="cutoff-ic" style={{ background: '#6366f1' }}><Bookmark size={20} color="#fff" /></div>
          <div style={{ minWidth: 0 }}>
            <div className="bold">Saved Bookmarks · {list.length}</div>
            <div className="small muted">{list.length ? 'Questions you saved with the bookmark button. Review them or practise just these.' : 'Tap the bookmark button on any question during a test or in your solutions to save it here.'}</div>
          </div>
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn btn-primary" disabled={!list.length} onClick={practice} data-practice-bookmarks><Play size={15} />Practice Bookmarked ({list.length})</button>
          {list.length > 0 && <button className="btn btn-soft btn-sm" onClick={() => setOpen((v) => !v)} aria-expanded={open}>{open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}{open ? 'Hide' : 'Review'}</button>}
          <a className="btn btn-ghost btn-sm" href="#/revision">Revision list</a>
        </div>
      </div>
      {open && list.length > 0 && <div className="col mt12" style={{ gap: 8 }}>{list.map((q) => (
        <div key={q.id} className="bm-item" data-bookmark-item>
          <div className="row between wrap" style={{ gap: 8 }}>
            <button className="bm-item-q" onClick={() => setShow(show === q.id ? null : q.id)} aria-expanded={show === q.id}><span className="badge b-pri">{subjectName(q.subject)}</span> <span>{q.q}</span></button>
            <button className="btn btn-ghost btn-sm" onClick={() => removeBookmark(user.id, q.id)} aria-label="Remove bookmark"><Trash2 size={14} />Remove</button>
          </div>
          {show === q.id && <div className="small mt8"><div className="opts">{q.opts.map((o, i) => <div key={i} className={'opt' + (i === q.ans ? ' right' : '')}><span className="k">{'ABCDE'[i]}</span><span style={{ whiteSpace: 'pre-wrap' }}>{o}</span></div>)}</div>{q.exp?.[0] && <p className="muted mt8 mb0">{q.exp[0]}</p>}</div>}
        </div>))}</div>}
    </div>
  );
}

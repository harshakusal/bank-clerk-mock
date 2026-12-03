import { useState } from 'react';
import { Play, Pencil, CopyPlus, Share2, Trash, FilePlus } from 'lucide-react';
import { useApp } from '../ctx';
import { useLaunch } from '../launch';
import { Spinner, Empty } from '../ui/kit';
import { encodeShare, appUrl, shareLink } from '../share';
import { loadMyExams, saveMyExam, deleteMyExam, totalOf, durationOf, toSpec, type CustomExam } from '../myexams';

export default function MyExams() {
  const { user, toast, nav } = useApp(); const { launch, busy } = useLaunch(); const [list, setList] = useState(() => loadMyExams(user.id)); const [working, setWorking] = useState('');
  const reload = () => setList(loadMyExams(user.id));
  const start = async (e: CustomExam) => { setWorking('Building a fresh paper…'); try { const spec = await toSpec(e, 'Moderate', setWorking); setWorking(''); await launch(spec); } finally { setWorking(''); } };
  const dup = (e: CustomExam) => { saveMyExam(user.id, { ...e, id: '', createdAt: '', name: e.name + ' (copy)' }); reload(); toast('Duplicated'); };
  const share = async (e: CustomExam) => { let c = await encodeShare({ ...e, id: '', createdAt: '', updatedAt: '' }); if (c.length > 12000) c = await encodeShare({ ...e, id: '', createdAt: '', updatedAt: '', sections: e.sections.map((s) => ({ ...s, own: undefined })) }); const r = await shareLink(appUrl('create?cfg=' + c), e.name, `Try my mock test "${e.name}"`); if (r === 'copied') toast('Share link copied'); };
  return (
    <div className="stack" style={{ maxWidth: 900, margin: '0 auto' }}>
      {(working || busy) && <div className="modal-bg"><div className="modal" style={{ maxWidth: 360 }}><Spinner label={working || 'Building…'} /></div></div>}
      <div className="page-head"><div><h1>My Exams</h1><p>Retake any time with fresh questions.</p></div><a className="btn btn-primary" href="#/create"><FilePlus size={16} />Create exam</a></div>
      {!list.length ? <div className="card"><Empty icon={<FilePlus size={20} />} title="No exams yet" text="Create a mock for any exam — placement, state or college test." /></div> :
        <div className="grid g2">{list.map((e) => (
          <div key={e.id} className="card col" style={{ gap: 10 }}>
            <div><div className="bold">{e.name}</div><div className="tiny muted">{totalOf(e)} Qs · {durationOf(e)} min · {e.sections.length} section{e.sections.length > 1 ? 's' : ''}{e.timing === 'sectional' ? ' · sectional' : ''}</div></div>
            <div className="row wrap" style={{ gap: 6 }}>
              <button className="btn btn-primary btn-sm" onClick={() => start(e)}><Play size={14} />Start</button>
              <button className="btn btn-sm" onClick={() => nav('create?edit=' + e.id)}><Pencil size={14} />Edit</button>
              <button className="btn btn-sm" onClick={() => dup(e)}><CopyPlus size={14} />Duplicate</button>
              <button className="btn btn-sm" onClick={() => share(e)}><Share2 size={14} />Share</button>
              <button className="btn btn-ghost btn-sm" aria-label="Delete" onClick={() => { if (confirm(`Delete “${e.name}”?`)) { deleteMyExam(user.id, e.id); reload(); } }}><Trash size={14} /></button>
            </div>
          </div>))}</div>}
    </div>
  );
}

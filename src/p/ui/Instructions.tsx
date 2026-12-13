import { useState } from 'react';
import { ChevronLeft, ChevronRight, Calculator as CalcIcon, Lock, User as UserIcon } from 'lucide-react';
import type { Paper, User } from '../store';
import { hashStr } from '../core';
import Md from './Md';
import { uiThemeOf, THEMES } from '../uiTheme';
import { examById } from '../exams';

export const rollNo = (u: User) => '2026' + String(hashStr(u.id + u.email) % 100000000).padStart(8, '0');
const fmtMin = (sec: number) => `${Math.round(sec / 60)} min`;

/** Real-CBT style two-page instruction screen shown before a timed test starts. */
export default function Instructions({ paper, user, onStart, onCancel, askName }: { paper: Paper; user: User; onStart: (name?: string) => void; onCancel: () => void; askName?: boolean }) {
  const [page, setPage] = useState(0); const [agree, setAgree] = useState(false); const [name, setName] = useState(askName ? '' : user.name);
  const ex0 = paper.examId ? examById(paper.examId) : undefined; const th = THEMES[ex0 ? uiThemeOf(ex0) : 'tcs-ion'];
  const m = paper.meta || {}; const n = paper.questions.length; const opts = m.optCount ?? Math.max(...paper.questions.map((q) => q.opts.length));
  const maxMarks = Math.round(paper.sections.reduce((a, s) => a + (s.end - s.start) * s.pos, 0) * 100) / 100;
  return (
    <div className={'inst theme-' + th.id}>
      <header className="inst-top"><b style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.examName || paper.title}</b><span className="es-tag" title="Layout modelled on computer-based tests. Not affiliated with IBPS, SBI, SSC, TCS or any exam body.">{th.badge} · exam-style</span></header>
      <div className="inst-body">
        <div className="inst-main">
          {page === 0 ? <>
            <h2>General instructions</h2>
            {m.freshness && !m.challenge && <div className="note small mb8 fresh-pill" data-freshness role="note">{m.freshness.repeated === 0 ? <><b>100% Fresh · No Repeats</b> — none of these {m.freshness.total} questions has appeared in your earlier tests.</> : <>Pool cycled for <b>{m.freshness.repeated}</b> static question{m.freshness.repeated === 1 ? '' : 's'} — all others 100% fresh. (Those topics have no unseen questions left, so the ones you saw longest ago are reused.)</>}</div>}
            <ol>
              <li>Total duration: <b>{paper.minutes} minutes</b>. The countdown timer at the top shows the time left. When it reaches zero, the test is submitted automatically.</li>
              <li>The question palette shows the status of each question:
                <ul className="inst-legend">
                  <li><i className="pq nv">1</i>You have not visited the question yet.</li>
                  <li><i className="pq na">2</i>You have not answered the question.</li>
                  <li><i className="pq an">3</i>You have answered the question.</li>
                  <li><i className="pq mk">4</i>You have not answered but marked it for review.</li>
                  <li><i className="pq am">5</i><span>Answered and marked for review — it <b>will be evaluated</b>.</span></li>
                </ul></li>
              <li>Click a question number in the palette to go to it directly{paper.sectional ? ' (within the current section)' : ''}. <b>This does not save your answer to the current question.</b></li>
              <li><b>Save & Next</b> saves your answer and moves on. <b>Mark for Review & Next</b> saves and marks it. <b>Clear Response</b> removes your answer.</li>
              <li>Selecting an option alone does not save it — an answer is counted only after <b>Save & Next</b> or <b>Mark for Review & Next</b>. Each question has <b>{opts} options</b> with one correct answer.</li>
            </ol>
          </> : <>
            <h2>Other important instructions</h2>
            <label className="row small mb8" style={{ gap: 8 }}>Choose your default language: <select className="input" style={{ width: 'auto', padding: '4px 8px' }} value="en" onChange={() => {}} aria-label="Default language"><option value="en">English</option></select><span className="tiny muted">(only English is available for this mock)</span></label>
            <div className="table-wrap"><table className="table"><thead><tr><th>Section</th><th>Questions</th><th>Marks</th><th>Negative</th>{paper.sectional && <th>Time</th>}</tr></thead>
              <tbody>{paper.sections.map((s) => <tr key={s.name}><td className="bold small">{s.name}</td><td>{s.end - s.start}</td><td>+{Math.round(s.pos * 100) / 100}</td><td>{s.neg ? '−' + Math.round(s.neg * 100) / 100 : 'None'}</td>{paper.sectional && <td>{s.time ? fmtMin(s.time) : '—'}</td>}</tr>)}</tbody>
              <tfoot><tr><td className="bold">Total</td><td className="bold">{n}</td><td className="bold">{maxMarks}</td><td /> {paper.sectional && <td className="bold">{paper.minutes} min</td>}</tr></tfoot></table></div>
            <ul className="mt12">
              {paper.sectional ? <li><Lock size={13} /> <b>Sectional timing:</b> each section has its own timer. You cannot move to another section until the time for the current one ends or you submit it, and you cannot return to a section after leaving it.</li> : <li>You can move between sections at any time within the total duration.</li>}
              <li>{m.calc ? <><CalcIcon size={13} /> An on-screen calculator is available from the top bar.</> : 'No calculator is allowed. Use rough work only.'}</li>
              {(m.notes || []).map((x) => <li key={x}>{x}</li>)}
              {m.pattern && <li>{m.pattern}</li>}
            </ul>
            {m.custom && <div className="card mt12"><div className="small bold mb8">Instructions from the exam creator</div><Md text={m.custom} /></div>}
            {askName && <label className="field mt16">Your name (shown to your friend)<input className="input" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" /></label>}
            <label className="row mt16 inst-agree"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span className="small">I have read and understood the instructions. I agree that I will not use any unfair means, and I am ready to begin the test.</span></label>
          </>}
        </div>
        <aside className="inst-who">
          <div className="inst-photo" aria-label="Candidate photo placeholder"><UserIcon size={36} /></div>
          <div style={{ minWidth: 0 }}><div className="bold mt8">{name || user.name}</div>
          <div className="tiny muted">Roll No: {rollNo(user)}</div>
          <div className="tiny muted">{m.examName || paper.title}</div></div>
        </aside>
      </div>
      <footer className="inst-foot">
        {page === 0 ? <><button className="btn" onClick={onCancel}>Cancel</button><div className="flex1" /><button className="btn btn-primary" onClick={() => setPage(1)}>Next <ChevronRight size={16} /></button></>
          : <><button className="btn" onClick={() => setPage(0)}><ChevronLeft size={16} />Previous</button><div className="flex1" /><button className="btn btn-primary" disabled={!agree || (askName && !name.trim())} onClick={() => onStart(askName ? name.trim() || undefined : undefined)}>I am ready to begin</button></>}
      </footer>
    </div>
  );
}

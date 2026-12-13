import { useMemo, useState } from 'react';
import { Printer, Calendar, Landmark } from 'lucide-react';
import { CA, CA_CATS, CA_EXAMS, CA_MONTHS, CA_COMPILED, type CaExam } from '../data/currentAffairs';

const CAT_COLOR: Record<string, string> = { 'Economy, RBI & Banking': '#0f766e', 'National, Polity & Schemes': '#4f46e5', 'Science, ISRO & Tech': '#2563eb', 'International & Summits': '#9333ea', Sports: '#ea580c', 'Awards, Books & Appointments': '#db2777', 'Defence & Security': '#b45309', 'Environment & Geography': '#16a34a' };
const monthLabel = (m: string) => { const [y, mo] = m.split('-').map(Number); return new Date(y, mo - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }); };
const shortDate = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' });
/** **bold** markers → <b> */
export const Rich = ({ s }: { s: string }) => <>{s.split('**').map((p, i) => (i % 2 ? <b key={i}>{p}</b> : <span key={i}>{p}</span>))}</>;

export default function MonthlyCapsule() {
  const [month, setMonth] = useState(''); const [exam, setExam] = useState<'' | CaExam>(''); const [withStatic, setWithStatic] = useState(true);
  const groups = useMemo(() => CA_CATS.map((cat) => ({ cat, items: CA.filter((c) => c.cat === cat && (!month || c.date.startsWith(month)) && (!exam || c.exams.includes(exam))).sort((a, b) => (a.date < b.date ? 1 : -1)) })).filter((g) => g.items.length), [month, exam]);
  const total = groups.reduce((a, g) => a + g.items.length, 0);
  const title = (month ? monthLabel(month) : 'All months') + (exam ? ' · ' + exam : '');
  function print() {
    const old = document.title; document.title = 'PrepNova Current Affairs Capsule - ' + (month ? monthLabel(month) : 'All months') + (exam ? ' - ' + exam : '');
    const restore = () => { document.title = old; removeEventListener('afterprint', restore); }; addEventListener('afterprint', restore); window.print(); setTimeout(restore, 4000);
  }
  return (
    <div className="stack" data-ca-capsule>
      <div className="card no-print" style={{ padding: 14 }}>
        <div className="row wrap" style={{ gap: 8 }}>
          <Calendar size={16} className="muted" />
          <select className="select" style={{ width: 'auto' }} aria-label="Capsule month" value={month} onChange={(e) => setMonth(e.target.value)} data-ca-cap-month><option value="">All months</option>{CA_MONTHS.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}</select>
          <label className="row small" style={{ gap: 6 }}><input type="checkbox" checked={withStatic} onChange={(e) => setWithStatic(e.target.checked)} data-ca-cap-static />Include static-GK line</label>
          <span className="flex1" />
          <button className="btn btn-primary btn-sm" onClick={print} data-ca-print><Printer size={14} />Print / Save PDF</button>
        </div>
        <div className="row wrap chip-scroll mt8" style={{ gap: 6 }} aria-label="Filter by exam">
          <span className="tiny muted bold" style={{ alignSelf: 'center', flex: 'none', whiteSpace: 'nowrap' }}>Exam:</span>
          <button className={'chip' + (!exam ? ' on' : '')} onClick={() => setExam('')} data-ca-cap-exam="All">All</button>
          {CA_EXAMS.map((x) => <button key={x} className={'chip' + (exam === x ? ' on' : '')} onClick={() => setExam(x)} data-ca-cap-exam={x}>{x}</button>)}
        </div>
      </div>
      <div className="capsule-sheet card" data-ca-sheet>
        <div className="capsule-brand"><div><b>PrepNova</b> · Current Affairs One-Liner Revision Capsule</div><div>{title} · {total} one-liners · Verified {CA_COMPILED}</div></div>
        <div className="card-head no-print"><h3>One-Liner Revision Sheet · {title}</h3><span className="tiny muted" data-ca-cap-count>{total} one-liners</span></div>
        {groups.length ? groups.map((g) => (
          <section key={g.cat} className="capsule-group" data-ca-cap-group={g.cat}>
            <h4 style={{ color: CAT_COLOR[g.cat], borderBottom: '2px solid ' + CAT_COLOR[g.cat] + '55' }}>{g.cat} <span className="tiny">({g.items.length})</span></h4>
            <ul>{g.items.map((c) => (
              <li key={c.id} data-ca-cap-line><span className="cap-date">{shortDate(c.date)}</span><span className="cap-one"><Rich s={c.one} />{withStatic && <span className="cap-static"><Landmark size={11} /> {c.staticLink.anchor}: {c.staticLink.facts[0]}</span>}</span></li>
            ))}</ul>
          </section>
        )) : <div className="empty"><h4>No items for this month/exam combination</h4><p className="small muted">Try “All months” or a different exam.</p></div>}
        <div className="capsule-foot">prepnova — free mock tests &amp; current affairs · harshakusal.github.io/bank-clerk-mock · Facts compiled from official releases and major news; always re-check dates before the exam.</div>
      </div>
    </div>
  );
}

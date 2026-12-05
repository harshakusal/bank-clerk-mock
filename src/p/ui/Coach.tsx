import { useMemo, useState } from 'react';
import { Sparkles, CalendarDays, Target, BookOpen, Dumbbell, FileCheck2, RotateCcw, Stethoscope, HelpCircle } from 'lucide-react';
import { EXAMS } from '../exams';
import { coachData, type PlanTask } from '../coach';
import { askAI, loadCoach, saveCoach } from '../aictx';
import { subjectName } from '../bank';

const ICON = { diagnose: Stethoscope, learn: BookOpen, practice: Dumbbell, mock: FileCheck2, revise: RotateCcw } as const;

/** AI personal coach card: today's plan from real weak areas + exam date. "Ask AI why" opens the tutor with the reason. */
export default function Coach({ uid, goal, tick }: { uid: string; goal?: string; tick: number }) {
  const [cfg, setCfg] = useState(() => loadCoach(uid)); const [edit, setEdit] = useState(false);
  const c = useMemo(() => coachData(uid, goal), [uid, goal, tick, cfg]); // eslint-disable-line
  const upd = (p: Partial<typeof cfg>) => { const n = { ...cfg, ...p }; saveCoach(uid, n); setCfg(n); };
  const askWhy = (t: PlanTask) => askAI({ action: 'why', prompt: `My coach suggested this task for today: "${t.title}" — ${t.detail}\nReason from my data: ${t.why}\n${c.exam ? `Target exam: ${c.exam.name}.` : ''} ${c.daysLeft != null ? `${c.daysLeft} days left.` : ''}\nExplain briefly why this matters for my score and give 2 concrete tips to do it well today.` });
  const dl = c.daysLeft;
  return (
    <div className="card coach" aria-label="AI coach">
      <div className="card-head" style={{ flexWrap: 'wrap', gap: 8 }}>
        <h3><Sparkles size={18} color="var(--primary)" />Your coach · today</h3>
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => setEdit((e) => !e)}><Target size={14} />{c.exam ? c.exam.short || c.exam.name : 'Set target exam'}{dl != null ? ` · ${dl >= 0 ? `${dl} day${dl === 1 ? '' : 's'} left` : 'date passed'}` : ''}</button>
      </div>
      {edit && <div className="coach-edit">
        <label className="small bold">Target exam<select className="input mt8" value={cfg.examId || c.exam?.id || ''} onChange={(e) => upd({ examId: e.target.value || undefined })}><option value="">Not set</option>{EXAMS.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
        <label className="small bold">Exam date<input className="input mt8" type="date" value={cfg.date || ''} onChange={(e) => upd({ date: e.target.value || undefined })} /></label>
        <button type="button" className="btn btn-sm btn-primary" onClick={() => setEdit(false)}>Done</button>
      </div>}
      <p className="small muted m0">{c.attempts ? `Built from your ${c.attempts} test${c.attempts === 1 ? '' : 's'} on this device${c.weak.length ? ` · weakest: ${c.weak.slice(0, 2).map((w) => `${w.topic} ${Math.round(w.accuracy)}%`).join(', ')}` : ''}.` : 'No tests yet — start with a short diagnostic so the plan can use your real weak areas.'} About {c.totalMins} min.</p>
      <ol className="coach-list">
        {c.tasks.map((t) => { const I = ICON[t.kind]; return <li key={t.id}>
          <span className="coach-ic"><I size={17} /></span>
          <div className="flex1" style={{ minWidth: 0 }}><a className="bold" href={t.href}>{t.title}</a><div className="small muted">{t.detail} · ~{t.mins} min</div></div>
          <button type="button" className="btn btn-sm btn-soft coach-why" onClick={() => askWhy(t)} aria-label={`Ask AI why: ${t.title}`}><HelpCircle size={14} />Ask AI why</button>
        </li>; })}
      </ol>
      <div className="row wrap" style={{ gap: 8 }}>
        <button type="button" className="btn btn-sm btn-primary" onClick={() => askAI({ action: 'plan' })}><Sparkles size={14} />Make my full AI study plan</button>
        {!cfg.date && <button type="button" className="btn btn-sm" onClick={() => setEdit(true)}><CalendarDays size={14} />Add exam date</button>}
        {c.weak[0] && <span className="tiny muted">Focus subject: {subjectName(c.weak[0].subject)}</span>}
      </div>
    </div>
  );
}

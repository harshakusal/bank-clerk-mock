import { useMemo, useState } from 'react';
import { CalendarClock, Target, ArrowRight, Pencil, Check } from 'lucide-react';
import {
  EXAM_PRESETS,
  DAILY_TARGETS,
  loadStudyPlan,
  saveStudyPlan,
  daysUntil,
  solvedQuestionsToday,
  presetFor,
  type StudyPlan,
} from '../studyPlan';

export default function ExamCountdown({
  variant = 'dashboard',
  uid,
  tick = 0,
  onStartExam,
  onSaved,
}: {
  variant?: 'landing' | 'dashboard';
  uid?: string;
  tick?: number;
  onStartExam?: (examId: string, examName: string) => void;
  onSaved?: (plan: StudyPlan) => void;
}) {
  const [plan, setPlan] = useState<StudyPlan | null>(() => loadStudyPlan());
  const [editing, setEditing] = useState(() => !loadStudyPlan());

  const defaultPreset = EXAM_PRESETS[0];
  const [examId, setExamId] = useState(plan?.examId || defaultPreset.id);
  const [customName, setCustomName] = useState(plan?.examName || defaultPreset.name);
  const [targetDate, setTargetDate] = useState(plan?.targetDate || defaultPreset.defaultDate);
  const [dateError, setDateError] = useState('');
  const [dailyTarget, setDailyTarget] = useState(plan?.dailyTarget || 30);

  const solvedToday = useMemo(() => solvedQuestionsToday(uid), [uid, tick, plan]);

  const handlePresetChange = (id: string) => {
    setExamId(id);
    setDateError('');
    const p = presetFor(id);
    if (p) {
      setCustomName(p.name);
      // Blank when the exam body has not announced a date yet.
      setTargetDate(p.defaultDate);
    } else if (id === 'custom') {
      setTargetDate('');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customName.trim() || defaultPreset.name;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
      setDateError('Please pick your target exam date.');
      return;
    }
    setDateError('');
    const saved = saveStudyPlan({
      examId,
      examName: cleanName,
      targetDate,
      dailyTarget,
    });
    setPlan(saved);
    setEditing(false);
    onSaved?.(saved);
  };

  const isDash = variant === 'dashboard';
  const hasDate = !!plan && /^\d{4}-\d{2}-\d{2}$/.test(plan.targetDate);
  const days = plan && hasDate ? daysUntil(plan.targetDate) : 0;
  const selectedPreset = presetFor(examId);
  const needsOwnDate = examId === 'custom' || (!!selectedPreset && !selectedPreset.defaultDate);
  const pct = plan ? Math.min(100, Math.round((solvedToday / Math.max(1, plan.dailyTarget)) * 100)) : 0;
  const remaining = plan ? Math.max(0, plan.dailyTarget - solvedToday) : 0;

  return (
    <div
      className={isDash ? 'card cd-dash' : 'lp-cd'}
      data-exam-countdown
      aria-labelledby={isDash ? 'cd-dash-h' : 'cd-lp-h'}
    >
      <div className={isDash ? 'cd-head' : 'lp-cd-head'}>
        <div className={isDash ? 'cd-title' : 'lp-cd-title'}>
          <span className={isDash ? 'cd-badge' : 'lp-cd-badge'}>
            <CalendarClock size={13} aria-hidden="true" />
            Exam Countdown &amp; Daily Target
          </span>
          <h3 id={isDash ? 'cd-dash-h' : 'cd-lp-h'}>
            {plan && !editing ? plan.examName : 'Set your target exam'}
          </h3>
        </div>
        {plan && !editing && (
          <button
            type="button"
            className={isDash ? 'btn btn-ghost btn-sm' : 'lp-cd-edit'}
            onClick={() => {
              setExamId(plan.examId);
              setCustomName(plan.examName);
              setTargetDate(plan.targetDate);
              setDailyTarget(plan.dailyTarget);
              setEditing(true);
            }}
          >
            <Pencil size={13} aria-hidden="true" /> Edit
          </button>
        )}
      </div>

      {editing || !plan ? (
        <form className={isDash ? 'cd-form' : 'lp-cd-form'} onSubmit={handleSave}>
          <div className="cd-field">
            <label htmlFor={isDash ? 'cd-exam-d' : 'cd-exam-l'}>Target exam</label>
            <select
              id={isDash ? 'cd-exam-d' : 'cd-exam-l'}
              className="cd-exam-select"
              value={examId}
              onChange={(e) => handlePresetChange(e.target.value)}
            >
              {EXAM_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.note})
                </option>
              ))}
              <option value="custom">Other / Custom exam</option>
            </select>
          </div>

          {examId === 'custom' && (
            <div className="cd-field">
              <label htmlFor={isDash ? 'cd-cname-d' : 'cd-cname-l'}>Exam name</label>
              <input
                id={isDash ? 'cd-cname-d' : 'cd-cname-l'}
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g. TSPSC Group 2"
                required
              />
            </div>
          )}

          <div className="cd-row2">
            <div className="cd-field">
              <label htmlFor={isDash ? 'cd-date-d' : 'cd-date-l'}>Exam date</label>
              <input
                id={isDash ? 'cd-date-d' : 'cd-date-l'}
                type="date"
                value={targetDate}
                onChange={(e) => {
                  setTargetDate(e.target.value);
                  setDateError('');
                }}
                required
                aria-describedby={needsOwnDate || dateError ? (isDash ? 'cd-date-hint-d' : 'cd-date-hint-l') : undefined}
                aria-invalid={dateError ? true : undefined}
              />
              {(needsOwnDate || dateError) && (
                <small id={isDash ? 'cd-date-hint-d' : 'cd-date-hint-l'} className="cd-date-hint" role={dateError ? 'alert' : undefined}>
                  {dateError ||
                    (examId === 'custom'
                      ? 'Pick your target exam date.'
                      : 'Exam date not announced officially yet. Pick your own target date.')}
                </small>
              )}
            </div>

            <div className="cd-field">
              <span className="cd-lbl">Daily target (Qs/day)</span>
              <div className="cd-pills" role="group" aria-label="Daily question target">
                {DAILY_TARGETS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={dailyTarget === n ? 'on' : ''}
                    aria-pressed={dailyTarget === n}
                    onClick={() => setDailyTarget(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="cd-form-foot">
            <button
              type="submit"
              className={isDash ? 'btn btn-primary btn-sm' : 'lp-btn lp-btn-sm lp-btn-primary'}
            >
              <Check size={14} aria-hidden="true" /> Save study target
            </button>
            {plan && (
              <button
                type="button"
                className={isDash ? 'btn btn-ghost btn-sm' : 'lp-cd-edit'}
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : (
        <div className={isDash ? 'cd-body' : 'lp-cd-body'}>
          <div className={isDash ? 'cd-stats' : 'lp-cd-stats'}>
            <div className="cd-days">
              <strong>{!hasDate ? '—' : days > 0 ? days : days === 0 ? 'Today' : 'Done'}</strong>
              <span>
                {!hasDate
                  ? 'No exam date set — tap Edit to pick your target date'
                  : days > 0
                  ? `day${days === 1 ? '' : 's'} left · ${new Date(plan.targetDate + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
                  : days === 0
                    ? 'Exam day — best of luck!'
                    : 'Target date passed — update anytime'}
              </span>
            </div>

            <div className="cd-prog">
              <div className="cd-prog-top">
                <span>
                  <Target size={13} aria-hidden="true" /> Today&apos;s target
                </span>
                <b>
                  {solvedToday} / {plan.dailyTarget} Qs
                </b>
              </div>
              <div className="cd-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Daily question target progress">
                <span style={{ width: `${pct}%` }} />
              </div>
              <small>
                {remaining === 0
                  ? 'Daily target complete! Keep your streak going.'
                  : `${remaining} more question${remaining === 1 ? '' : 's'} to hit today’s goal.`}
              </small>
            </div>
          </div>

          {onStartExam && (
            <div className={isDash ? 'cd-foot' : 'lp-cd-foot'}>
              <button
                type="button"
                className={isDash ? 'btn btn-primary btn-sm' : 'lp-link'}
                onClick={() => onStartExam(plan.examId === 'custom' ? '' : plan.examId, plan.examName)}
              >
                Practise {plan.examName} <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

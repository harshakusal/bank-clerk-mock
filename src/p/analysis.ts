import type { Paper, Summary, TopicStat, SectionStat, TopicProgress } from './store';
import { todayKey } from './store';
import { subjectName } from './bank';
import { lessonFor } from './lessons';

export function scoreAttempt(paper: Paper, answers: (number | null)[], times: number[], kind = paper.kind): Summary {
  const sections: SectionStat[] = paper.sections.map((s) => {
    const st: SectionStat = { name: s.name, total: s.end - s.start, attempted: 0, correct: 0, wrong: 0, score: 0, max: Math.round((s.end - s.start) * s.pos * 100) / 100, timeSec: 0 };
    for (let i = s.start; i < s.end; i++) { const a = answers[i]; st.timeSec += times[i] || 0; if (a == null) continue; st.attempted++; if (a === paper.questions[i].ans) { st.correct++; st.score += s.pos; } else { st.wrong++; st.score -= s.neg; } }
    st.score = Math.round(st.score * 100) / 100; return st;
  });
  const tmap: Record<string, TopicStat> = {};
  paper.questions.forEach((q, i) => {
    const k = `${q.subject}|${q.topic}|${q.sub}`; const t = (tmap[k] ||= { subject: q.subject, topic: q.topic, sub: q.sub, total: 0, attempted: 0, correct: 0, wrong: 0, timeSec: 0 });
    t.total++; t.timeSec += times[i] || 0; const a = answers[i]; if (a == null) return; t.attempted++; if (a === q.ans) t.correct++; else t.wrong++;
  });
  const sum = (f: (s: SectionStat) => number) => sections.reduce((a, s) => a + f(s), 0);
  const attempted = sum((s) => s.attempted), correct = sum((s) => s.correct);
  const total = paper.questions.length; const accuracy = attempted ? Math.round((correct / attempted) * 1000) / 10 : 0;
  const s: Summary = { id: paper.id, at: new Date().toISOString(), dateKey: todayKey(), kind, title: paper.title, examId: paper.examId, key: paper.key, level: paper.level, total, attempted, correct, wrong: sum((s) => s.wrong), skipped: total - attempted, score: Math.round(sum((s) => s.score) * 100) / 100, max: Math.round(sum((s) => s.max) * 100) / 100, accuracy, timeSec: Math.round(times.reduce((a, b) => a + (b || 0), 0)), sections, topics: Object.values(tmap) };
  if (kind === 'conquer') s.passed = total > 0 && correct / total >= 0.8;
  return s;
}

export interface Weak { subject: string; topic: string; sub: string; acc: number; attempted: number; total: number; reason: string; fix: string[] }
export function weakAreas(s: Summary): Weak[] {
  const out: Weak[] = [];
  for (const t of s.topics) {
    const acc = t.attempted ? (t.correct / t.attempted) * 100 : 0; const avg = t.total ? t.timeSec / t.total : 0;
    const skippedMost = t.attempted < t.total / 2;
    if (t.total >= 1 && (acc < 60 || skippedMost || (t.wrong >= 2 && acc < 75))) {
      const lesson = lessonFor(t.subject, t.topic); const fix: string[] = [];
      if (skippedMost) fix.push(`You skipped ${t.total - t.attempted} of ${t.total}. Learn the basic method first, then attempt at least the easy ones.`);
      if (t.wrong >= 2) fix.push(`${t.wrong} wrong answers — review each solution below and redo them without looking.`);
      if (avg > 75) fix.push(`Slow: ~${Math.round(avg)}s per question. Use the shortcut method and practise timed sets.`);
      if (lesson?.tricks?.[0]) fix.push(`Trick: ${lesson.tricks[0]}`);
      if (lesson?.mistakes?.[0]) fix.push(`Avoid: ${lesson.mistakes[0]}`);
      fix.push(`Do 2 Practice sets of ${t.topic} (Easy → Hard), then attempt its Conquer test.`);
      out.push({ subject: t.subject, topic: t.topic, sub: t.sub, acc, attempted: t.attempted, total: t.total, reason: skippedMost ? 'Mostly skipped' : acc < 40 ? 'Low accuracy' : 'Needs work', fix });
    }
  }
  return out.sort((a, b) => a.acc - b.acc || b.total - a.total);
}

export function strengths(s: Summary) { return s.topics.filter((t) => t.attempted >= 2 && t.correct / t.attempted >= 0.8).sort((a, b) => b.correct - a.correct); }

export interface PlanDay { day: string; focus: string; tasks: string[] }
export function studyPlan(weak: { subject: string; topic: string }[], strong: { topic: string }[] = []): PlanDay[] {
  const list = weak.length ? weak : [{ subject: 'quant', topic: 'Percentages' }];
  const days: PlanDay[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i + 1);
    const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    if (i === 6) { days.push({ day: label, focus: 'Full mock + review', tasks: ['Take one full-length mock of your target exam.', 'Spend as long reviewing as you spent writing it — note every mistake.', 'Compare with this attempt in Analytics.'] }); continue; }
    if (i === 3) { days.push({ day: label, focus: 'Mixed revision', tasks: [`Mixed practice: ${list.slice(0, 3).map((w) => w.topic).join(', ')}`, 'Re-attempt all wrong questions from the past 3 days.', strong[0] ? `Keep ${strong[0].topic} sharp with one quick set.` : 'One 15-minute speed drill.'] }); continue; }
    const w = list[(i > 3 ? i - 1 : i) % list.length];
    days.push({ day: label, focus: `${w.topic} (${subjectName(w.subject)})`, tasks: [`Learn: read the concept and all methods for ${w.topic} (20 min).`, `Practice: 2 graded sets, Easy → Hard, with instant feedback (30 min).`, `Conquer: attempt the mastery test; target ≥ 80%.`] });
  }
  return days;
}

export function topicTipsFromProgress(p: TopicProgress[]) { return p.filter((t) => t.attempted >= 3 && t.accuracy < 60 && !t.conquered).sort((a, b) => a.accuracy - b.accuracy).slice(0, 6); }
export const fmtTime = (s: number) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return h ? `${h}h ${m}m` : m ? `${m}m ${x}s` : `${x}s`; };
export const clock = (s: number) => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0'); };

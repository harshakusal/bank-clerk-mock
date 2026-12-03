import { SUBJECTS, topicTree, type Filter } from './bank';
/** Map free text (e.g. "boats and streams hard") to built-in topic filters, for AI fallback and search. */
export function matchTopics(text: string, max = 6): Filter[] {
  const words = text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !['and', 'the', 'for', 'with', 'questions', 'question', 'test', 'quiz', 'hard', 'easy', 'moderate', 'level', 'exam', 'mcq', 'mcqs', 'on', 'of'].includes(w));
  if (!words.length) return [];
  const tree = topicTree(); const scored: { f: Filter; s: number }[] = [];
  for (const sub of SUBJECTS) for (const t of tree[sub.id] || []) {
    const hay = (t.topic + ' ' + t.subs.join(' ') + ' ' + sub.name).toLowerCase(); let s = 0;
    for (const w of words) if (hay.includes(w)) s += t.topic.toLowerCase().includes(w) ? 3 : 1;
    if (s > 0) scored.push({ f: { subject: sub.id, topics: [t.topic] }, s });
  }
  return scored.sort((a, b) => b.s - a.s).slice(0, max).filter((x, _, arr) => x.s >= arr[0].s / 2).map((x) => x.f);
}

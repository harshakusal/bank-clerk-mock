import { useState } from 'react';
import { useApp } from './ctx';
import { makePaper } from './makePaper';
import type { BuildSpec, SpecSection } from './paper';
import { loadSeen } from './store';
import type { Exam } from './exams';
import type { Level } from './core';
import type { Filter } from './bank';

export const newSeed = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
export function specFromExam(e: Exam, level: Level, opts: { practice?: boolean; sectional?: boolean; scale?: number } = {}): Omit<BuildSpec, 'seen' | 'seed'> {
  const scale = opts.scale ?? 1;
  return { title: e.name + (scale < 1 ? ' (mini)' : ''), kind: 'exam', examId: e.id, key: 'exam:' + e.id, level, minutes: Math.max(5, Math.round(e.minutes * scale)), sectional: (opts.sectional ?? !!e.sectional) && scale === 1, practice: !!opts.practice, engine: e.engine && scale === 1, sections: e.sections.map((s) => ({ name: s.name, count: Math.max(1, Math.round(s.count * scale)), from: s.from, time: s.time, pos: s.pos, neg: s.neg })) };
}
export function quickSpec(title: string, from: Filter[], n: number, level: Level, minutes: number, extra: Partial<BuildSpec> = {}): Omit<BuildSpec, 'seen' | 'seed'> {
  const sections: SpecSection[] = [{ name: title, count: n, from, pos: 1, neg: 0.25 }];
  return { title, kind: 'custom', key: 'q:' + title, level, minutes, sectional: false, practice: false, sections, ...extra };
}
export function useLaunch() {
  const { user, startPaper, toast } = useApp(); const [busy, setBusy] = useState(false);
  async function launch(spec: Omit<BuildSpec, 'seen' | 'seed'> & { seed?: number }) {
    if (busy) return; setBusy(true);
    try {
      const p = await makePaper({ ...spec, seed: spec.seed ?? newSeed(), seen: Array.from(loadSeen(user.id)).slice(-2500) });
      if (!p.questions.length) { toast('No questions available for that selection. Try other topics.'); return; }
      startPaper(p);
    } catch (e) { toast('Could not build the test: ' + (e as Error).message); } finally { setBusy(false); }
  }
  return { launch, busy };
}

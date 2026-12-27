import { drawQuestions } from './bank';
import type { BuildSpec } from './paper';
import { GENERIC_GK_EXAMS, getState, stateById, ALL_INDIA } from './states';

/**
 * For generic state-level mocks, put some of the chosen state's GK questions first in the general-knowledge
 * sections (about a quarter of the section, at most 15), when the bank has GK for that state.
 */
export function withStateGk<T extends Omit<BuildSpec, 'seed'> & { seed?: number }>(spec: T): T {
  const st = getState();
  if (!st || st === ALL_INDIA || !spec.examId || !GENERIC_GK_EXAMS.has(spec.examId)) return spec;
  const topics = stateById(st)?.gk;
  if (!topics?.length) return spec;
  let changed = false;
  const sections = spec.sections.map((s, i) => {
    if (!s.from.some((f) => f.subject === 'gk') || s.extra?.length) return s;
    const n = Math.min(15, Math.max(2, Math.round(s.count * 0.25)));
    const extra = drawQuestions([{ subject: 'gk', topics }], n, { level: spec.level, seed: (spec.seed ?? 1) + i * 7919 });
    if (!extra.length) return s;
    changed = true;
    return { ...s, extra };
  });
  return changed ? { ...spec, sections } : spec;
}

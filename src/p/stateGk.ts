import { drawQuestions, topicTree, type Filter } from './bank';
import { APTS_CA_TOPIC, type BuildSpec } from './paper';
import { GENERIC_GK_EXAMS, getState, stateById, STATES, ALL_INDIA } from './states';

/** Every state-specific GK topic in the bank (e.g. "Bihar GK", "Andhra Pradesh GK"). */
const STATE_GK_TOPICS = new Set(STATES.flatMap((s) => s.gk ?? []));
/** Sub-topics of "Police & Criminal Law" that are about AP police / administration. */
const AP_POLICE_SUBS = new Set(['AP police & law basics', 'AP polity, administration & law basics (expanded)']);
const AP_TS = new Set(['ap', 'ts']);

/**
 * Rewrite a section's filters so other states' state-specific GK is left out:
 * - a GK filter without a topic list (all GK) becomes a list of every GK topic except other states' GK;
 * - other states' GK topics are dropped from explicit topic lists;
 * - outside AP / Telangana, the AP-specific sub-topics of "Police & Criminal Law" are dropped.
 * National GK topics are untouched, so sections still fill completely.
 */
function withoutOtherStateGk(from: Filter[], own: Set<string>, keepApPolice: boolean): { from: Filter[]; changed: boolean } {
  const others = new Set([...STATE_GK_TOPICS].filter((t) => !own.has(t)));
  const allGk = (topicTree().gk ?? []).map((t) => t.topic);
  let changed = false;
  const out: Filter[] = [];
  for (const f of from) {
    if (f.subject !== 'gk') { out.push(f); continue; }
    let topics = f.topics?.length ? f.topics : undefined;
    // An all-GK filter becomes an explicit topic list; that list would pick up 'AP & TS Current Affairs', which only AP / Telangana may draw.
    if (!topics && others.size) { topics = allGk.filter((t) => !others.has(t) && (keepApPolice || t !== APTS_CA_TOPIC)); changed = true; }
    else if (topics && topics.some((t) => others.has(t))) { topics = topics.filter((t) => !others.has(t)); changed = true; }
    let subs = f.subs;
    if (!keepApPolice && (!topics || topics.includes('Police & Criminal Law'))) {
      if (subs?.length) { if (subs.some((s) => AP_POLICE_SUBS.has(s))) { subs = subs.filter((s) => !AP_POLICE_SUBS.has(s)); changed = true; } }
      else {
        const policeSubs = (topicTree().gk ?? []).find((t) => t.topic === 'Police & Criminal Law')?.subs ?? [];
        const keep = policeSubs.filter((s) => !AP_POLICE_SUBS.has(s));
        if (keep.length && keep.length < policeSubs.length) {
          // Only the police topic needs the sub restriction; split it from the other topics so they keep all their sub-topics.
          if (!topics || (topics.length === 1 && topics[0] === 'Police & Criminal Law')) { out.push({ ...f, topics: ['Police & Criminal Law'], subs: keep }); changed = true; continue; }
          if (topics.includes('Police & Criminal Law')) {
            out.push({ ...f, topics: topics.filter((t) => t !== 'Police & Criminal Law') });
            out.push({ ...f, topics: ['Police & Criminal Law'], subs: keep });
            changed = true; continue;
          }
        }
      }
    }
    if (topics && !topics.length) continue; // filter only had other states' GK
    out.push(topics === f.topics && subs === f.subs ? f : { ...f, topics, subs });
  }
  return { from: out.length ? out : from, changed };
}

/**
 * For generic state-level mocks, when a state is chosen:
 * 1. keep other states' state-specific GK out of the paper, and
 * 2. put some of the chosen state's GK questions first in the general-knowledge sections (about a quarter of the
 *    section, at most 15), when the bank has GK for that state.
 */
export function withStateGk<T extends Omit<BuildSpec, 'seed'> & { seed?: number }>(spec: T): T {
  const st = getState();
  if (!st || st === ALL_INDIA || !spec.examId || !GENERIC_GK_EXAMS.has(spec.examId)) return spec;
  if (spec.meta?.challenge) return spec; // challenges must rebuild the challenger's exact paper
  const topics = stateById(st)?.gk ?? [];
  const own = new Set(topics);
  let changed = false;
  const sections = spec.sections.map((s, i) => {
    if (!s.from.some((f) => f.subject === 'gk')) return s;
    const cleaned = withoutOtherStateGk(s.from, own, AP_TS.has(st));
    let next = cleaned.changed ? { ...s, from: cleaned.from } : s;
    if (cleaned.changed) changed = true;
    if (topics.length && !s.extra?.length) {
      const n = Math.min(15, Math.max(2, Math.round(s.count * 0.25)));
      const extra = drawQuestions([{ subject: 'gk', topics }], n, { level: spec.level, seed: (spec.seed ?? 1) + i * 7919 });
      if (extra.length) { next = { ...next, extra }; changed = true; }
    }
    return next;
  });
  return changed ? { ...spec, sections } : spec;
}

/**
 * Filters of a generic state-level mock after the chosen state's GK scoping (other states' GK left out),
 * for features that pick questions directly. Unchanged when no state is chosen or the exam is not a generic GK mock.
 */
export function genericStateFilters(examId: string | undefined, from: Filter[]): Filter[] {
  const st = getState();
  if (!st || st === ALL_INDIA || !examId || !GENERIC_GK_EXAMS.has(examId)) return from;
  const own = new Set(stateById(st)?.gk ?? []);
  return withoutOtherStateGk(from, own, AP_TS.has(st)).from;
}

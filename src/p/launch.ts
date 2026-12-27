import { useState } from 'react';
import { useApp } from './ctx';
import { makePaper } from './makePaper';
import type { BuildSpec, SpecSection } from './paper';
import { registryKeys, recordSeen, loadSeriesPaper, saveSeriesPaper } from './seen';
import type { Paper } from './store';
import { isSignedIn, requireAccount } from './ui/Gate';
import { isFullCatalogMock, freeMockUsed, freeMockState, FREE_MOCK_USED_REASON } from './guestMock';
import type { Exam } from './exams';
import type { Level } from './core';
import type { Filter } from './bank';
import { withStateGk } from './stateGk';

export const newSeed = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
export function specFromExam(e: Exam, level: Level, opts: { practice?: boolean; sectional?: boolean; scale?: number; pattern?: string } = {}): Omit<BuildSpec, 'seen' | 'seed'> {
  const scale = opts.scale ?? 1;
  return { title: e.name + (scale < 1 ? ' (mini)' : ''), kind: 'exam', examId: e.id, key: 'exam:' + e.id, level, minutes: Math.max(5, Math.round(e.minutes * scale)), sectional: (opts.sectional ?? !!e.sectional) && scale === 1, practice: !!opts.practice, engine: e.engine && scale === 1, sections: e.sections.map((s) => ({ name: s.name, count: Math.max(1, Math.round(s.count * scale)), from: s.from, time: s.time ? Math.max(60, Math.round(s.time * scale)) : undefined, pos: s.pos, neg: s.neg })), optCount: e.opts === 5 ? 5 : 4, mix: level === 'Exam-level' ? e.mix : undefined, meta: { examName: e.name, body: e.body, calc: !!e.calc, notes: e.note ? [e.note] : undefined, pattern: opts.pattern } };
}
export function quickSpec(title: string, from: Filter[], n: number, level: Level, minutes: number, extra: Partial<BuildSpec> = {}): Omit<BuildSpec, 'seen' | 'seed'> {
  const sections: SpecSection[] = [{ name: title, count: n, from, pos: 1, neg: 0.25 }];
  return { title, kind: 'custom', key: 'q:' + title, level, minutes, sectional: false, practice: false, sections, ...extra };
}
export function useLaunch() {
  const { user, startPaper, toast } = useApp(); const [busy, setBusy] = useState(false);
  async function launch(spec: Omit<BuildSpec, 'seen' | 'seed'> & { seed?: number; seen?: string[]; seriesKey?: string }) {
    if (busy) return;
    if (!isSignedIn()) { // guests: one full catalog mock is free; everything else asks for a free account before the paper is generated
      const full = isFullCatalogMock(spec);
      if (!full || freeMockUsed()) { requireAccount(full ? FREE_MOCK_USED_REASON : 'Starting a mock or practice test'); return; }
      const st = freeMockState();
      if (st.paperId) { let ip: string | null = null; try { ip = JSON.parse(localStorage.getItem('lp.u.guest.inprogress') || 'null')?.paper?.id ?? null; } catch { ip = null; } if (ip === st.paperId) { toast('Your free mock is still unfinished. Resume it from the Dashboard, or discard it there to start a different mock.'); return; } }
    }
    setBusy(true);
    try {
      if (spec.seriesKey) { const c = loadSeriesPaper<Paper>(user.id, spec.seriesKey); if (c?.questions?.length) { startPaper(c); return; } }
      const challenge = !!spec.meta?.challenge;
      // Challenges must rebuild the challenger's exact paper, so they keep the seen list stored in the link (older links: original algorithm).
      const fresh = challenge ? !!spec.fresh : true;
      const seen = challenge || spec.seen !== undefined ? spec.seen : registryKeys(user.id);
      const p = await makePaper(withStateGk({ ...spec, fresh, seed: spec.seed ?? newSeed(), seen: seen ?? [] }));
      if (!p.questions.length) { toast('No questions available for that selection. Try other topics.'); return; }
      if (spec.seriesKey) saveSeriesPaper(user.id, spec.seriesKey, p);
      recordSeen(user.id, p.questions); // served questions count as seen even if the test is abandoned
      startPaper(p);
    } catch (e) { toast('Could not build the test: ' + (e as Error).message); } finally { setBusy(false); }
  }
  return { launch, busy };
}

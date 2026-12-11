import { session } from './cloud';
/** Shared context for the always-available AI tutor: what page/exam/topic/question the student is looking at. */
import type { Q } from './core';

export interface PageCtx { route: string; label: string; examId?: string; exam?: string; subject?: string; topic?: string }
export interface QCtx { q: Q; user?: number | null }
export interface AskOpts { q?: Q; user?: number | null; prompt?: string; action?: string }

let page: PageCtx = { route: '', label: '' };
let qctx: QCtx | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => { try { f(); } catch { /* ignore */ } });

export const getPage = () => page;
export const getQ = () => qctx;
export function setPageCtx(p: Partial<PageCtx> & { route: string }) {
  const same = page.route === p.route;
  page = { ...(same ? page : { label: '' }), ...p, label: p.label ?? (same ? page.label : '') } as PageCtx;
  if (!same) qctx = null; // a question from another page is no longer "this question"
  emit();
}
export const setQCtx = (c: QCtx | null) => { qctx = c; emit(); };
export function subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; }

/** Open the tutor (optionally about a question, and optionally run a quick action or prompt). */
export function askAI(o: AskOpts = {}) {
  if (!session()) { dispatchEvent(new CustomEvent('lp-gate', { detail: 'The Ask AI tutor' })); return; }
  if (o.q) qctx = { q: o.q, user: o.user ?? null };
  emit();
  window.dispatchEvent(new CustomEvent('pn-ask-ai', { detail: { prompt: o.prompt, action: o.action } }));
}

// ---------- coach settings (target exam + exam date), per user, on this device ----------
export interface CoachCfg { examId?: string; date?: string }
export const loadCoach = (uid: string): CoachCfg => { try { return JSON.parse(localStorage.getItem(`lp.u.${uid}.coach`) || '{}') || {}; } catch { return {}; } };
export const saveCoach = (uid: string, c: CoachCfg) => { try { localStorage.setItem(`lp.u.${uid}.coach`, JSON.stringify(c)); } catch { /* ignore */ } };

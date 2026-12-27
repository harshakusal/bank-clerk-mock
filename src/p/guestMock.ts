import type { Paper } from './store';
import { isSignedIn } from './ui/Gate';

/**
 * Guests get one full mock test of any catalog exam without signing up.
 * The state lives in localStorage: { paperId, used } — paperId is the free mock that was started,
 * used becomes true once that mock is submitted.
 */
export const FREE_MOCK_KEY = 'lp.guest.freeMock';
export const FREE_MOCK_USED_REASON = 'You have used your one free mock';
export const FREE_MOCK_EVENT = 'lp-freemock';

type FreeMockState = { paperId?: string; used?: boolean };
export function freeMockState(): FreeMockState { try { return JSON.parse(localStorage.getItem(FREE_MOCK_KEY) || '{}') || {}; } catch { return {}; } }
export const freeMockUsed = () => !!freeMockState().used;

/** A full-length mock of a catalog exam (not mini, practice, challenge, custom, AI or quiz papers). */
export function isFullCatalogMock(p: { kind?: string; examId?: string; practice?: boolean; title?: string; meta?: { challenge?: string } }): boolean {
  return p.kind === 'exam' && !!p.examId && !p.practice && !p.meta?.challenge && !/\(mini\)\s*$/i.test(p.title || '');
}

function inProgressId(): string | null { try { return JSON.parse(localStorage.getItem('lp.u.guest.inprogress') || 'null')?.paper?.id ?? null; } catch { return null; } }

/** May this guest start (or resume) this paper without an account? */
export function guestMayStart(p: Paper): boolean {
  if (isSignedIn()) return true;
  if (!isFullCatalogMock(p)) return false;
  const s = freeMockState();
  if (s.used) return false;
  // Only one free paper: once a free mock was started, only that same paper can be resumed (unless it was discarded).
  if (s.paperId && s.paperId !== p.id && inProgressId() === s.paperId) return false;
  return true;
}
export function noteGuestMockStarted(p: Paper) {
  if (isSignedIn() || !isFullCatalogMock(p)) return;
  const s = freeMockState(); if (s.used) return;
  localStorage.setItem(FREE_MOCK_KEY, JSON.stringify({ paperId: p.id, used: false }));
  dispatchEvent(new Event(FREE_MOCK_EVENT));
}
export function noteGuestMockFinished(uid: string, p: Paper) {
  if (uid !== 'guest' || !isFullCatalogMock(p)) return;
  localStorage.setItem(FREE_MOCK_KEY, JSON.stringify({ paperId: p.id, used: true }));
  dispatchEvent(new Event(FREE_MOCK_EVENT));
}

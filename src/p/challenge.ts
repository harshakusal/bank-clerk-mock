import type { BuildSpec } from './paper';
import type { Attempt } from './store';
import { encodeShare, decodeShare, appUrl } from './share';
import { hashStr } from './core';
import { apiCreate, type Row } from './api';

/** A challenger's public result. Only name + numbers — no email, id or history. */
export interface Result { name: string; score: number; max: number; accuracy: number; time: number; sections: { name: string; score: number; max: number }[]; at: string }
export interface Challenge { v: 1; title: string; spec: Omit<BuildSpec, 'seen'>; seen: string[]; chain: Result[]; sid?: string }
export interface SavedChallenge { key: string; title: string; link: string; chain: Result[]; mine?: Result; at: string; role: 'sent' | 'received'; sid?: string; board?: Row[]; postedFor?: string }

/** Stable id: the server id when the challenge lives on the server, else a hash of the test config. */
export const challengeKey = (c: Pick<Challenge, 'spec' | 'sid'>) => c.sid || (hashStr(JSON.stringify(c.spec)) >>> 0).toString(36);
export function resultOf(a: Attempt, name: string): Result {
  const s = a.summary; const r2 = (x: number) => Math.round(x * 100) / 100;
  return { name: name.slice(0, 30), score: r2(s.score), max: r2(s.max), accuracy: s.accuracy, time: s.timeSec, sections: s.sections.map((x) => ({ name: x.name, score: r2(x.score), max: r2(x.max) })), at: s.at };
}
/** Build a challenge from a finished attempt (returns null for papers that cannot be rebuilt, e.g. older attempts). */
export function challengeFrom(a: Attempt, name: string, prevChain: Result[] = []): Challenge | null {
  const spec = a.paper.meta?.spec as Omit<BuildSpec, 'seen'> | undefined; if (!spec) return null;
  return { v: 1, title: a.paper.title, spec, seen: (a.paper.meta?.spec as { fresh?: boolean } | undefined)?.fresh ? (a.paper.meta?.seenAll ?? a.paper.meta?.seenUsed ?? []) : (a.paper.meta?.seenUsed ?? []), chain: [...prevChain, resultOf(a, name)].slice(-6) };
}
/** A challenge without a score yet (from an exam or topic page): "Take this exact test". */
export function openChallenge(title: string, spec: Omit<BuildSpec, 'seen'>): Challenge { return { v: 1, title, spec, seen: [], chain: [] }; }
/** Create the challenge on the server (short link + live leaderboard); fall back to a self-contained link when the API is offline. */
export async function challengeLink(c: Challenge, challenger: string): Promise<{ link: string; sid?: string }> {
  try { const sid = await apiCreate(c, challenger); return { link: appUrl('challenge?id=' + sid), sid }; }
  catch { return { link: appUrl('challenge?c=' + (await encodeShare({ ...c, sid: undefined }))) }; }
}
export async function readChallenge(code: string): Promise<Challenge> { const c = await decodeShare<Challenge>(code); if (c?.v !== 1 || !c.spec?.sections) throw new Error('Invalid challenge link'); return c; }

const LK = 'lp.challenges';
export const loadChallenges = (): SavedChallenge[] => { try { return JSON.parse(localStorage.getItem(LK) || '[]'); } catch { return []; } };
export function updateChallenge(key: string, role: SavedChallenge['role'], patch: Partial<SavedChallenge>) { const all = loadChallenges(); const i = all.findIndex((c) => c.key === key && c.role === role); if (i < 0) return; all[i] = { ...all[i], ...patch }; try { localStorage.setItem(LK, JSON.stringify(all)); } catch { /* full */ } }
export function saveChallenge(x: SavedChallenge) { const all = loadChallenges().filter((c) => !(c.key === x.key && c.role === x.role)); all.unshift(x); try { localStorage.setItem(LK, JSON.stringify(all.slice(0, 50))); } catch { /* full */ } }
export const findChallenge = (key: string) => loadChallenges().find((c) => c.key === key && c.role === 'received') || loadChallenges().find((c) => c.key === key);
export const fmtDur = (sec: number) => (sec >= 60 ? `${Math.round(sec / 60)} min` : `${sec}s`);
export function winner(a: Result, b: Result): 'a' | 'b' | 'tie' { if (a.score !== b.score) return a.score > b.score ? 'a' : 'b'; if (a.accuracy !== b.accuracy) return a.accuracy > b.accuracy ? 'a' : 'b'; if (a.time !== b.time) return a.time < b.time ? 'a' : 'b'; return 'tie'; }

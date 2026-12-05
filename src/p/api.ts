/** PrepNova challenge API (Railway). Only display names and scores are sent — never email, id or history. */
import type { Challenge, Result } from './challenge';

export const API_BASE = 'https://challenge-api-production-c2326a1c.up.railway.app';
export interface Row { rank: number; name: string; score: number; max: number; accuracy: number; time: number; owner: boolean; at: string }
export interface ServerChallenge { id: string; title: string; challenger: string; payload: Challenge; createdAt: string; leaderboard: Row[] }

/** Anonymous random id for this browser, so a friend's retake updates their row instead of adding a new one. */
export function clientId(): string {
  let id = localStorage.getItem('lp.cid');
  if (!id || !/^[A-Za-z0-9_-]{6,40}$/.test(id)) { const b = crypto.getRandomValues(new Uint8Array(12)); id = btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); localStorage.setItem('lp.cid', id); }
  return id;
}
async function req<T>(path: string, body?: unknown, timeoutMs = 8000): Promise<T> {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(API_BASE + path, { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined, signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j as { error?: string }).error || `Server error ${r.status}`);
    return j as T;
  } finally { clearTimeout(t); }
}
const plain = (r: Result) => ({ score: r.score, max: r.max, accuracy: r.accuracy, time: r.time, sections: r.sections });
export const apiCreate = async (c: Challenge, challenger: string): Promise<string> => {
  const last = c.chain[c.chain.length - 1];
  return (await req<{ id: string }>('/challenges', { owner: clientId(), title: c.title.slice(0, 120), challenger: challenger.slice(0, 30), payload: c, result: last ? plain(last) : undefined })).id;
};
export const apiGet = (id: string) => req<ServerChallenge>('/challenges/' + encodeURIComponent(id));
export const apiPostResult = async (id: string, r: Result): Promise<Row[]> => (await req<{ leaderboard: Row[] }>(`/challenges/${encodeURIComponent(id)}/results`, { client: clientId(), name: r.name, ...plain(r) })).leaderboard;
export const apiMine = async () => (await req<{ challenges: Omit<ServerChallenge, 'payload'>[] }>(`/owners/${clientId()}/challenges`)).challenges;

/** Percentile among real attempts of the same exam (server counts only real, non-test attempts; null below its minimum). */
export const apiPercentile = (exam: string, pct: number) => req<{ n: number; min: number; percentile?: number }>(`/a/percentile?exam=${encodeURIComponent(exam)}&pct=${pct.toFixed(2)}`, undefined, 6000);

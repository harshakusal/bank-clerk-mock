import { type Q, type Level, hashStr } from './core';
import { loadSettings } from './store';
import { API_BASE } from './api';

/**
 * AI provider abstraction.
 * Default: Pollinations (https://text.pollinations.ai) — free, no key, CORS-enabled, rate-limited, best-effort.
 * A paid key can be added later in Settings (stored only in this browser's localStorage), or by changing DEFAULT_PROVIDER.
 * Never commit API keys to this public repository.
 */
export const DEFAULT_PROVIDER: 'pollinations' | 'openai' | 'gemini' = 'pollinations';
export interface Msg { role: 'system' | 'user' | 'assistant'; content: string }
export interface ChatOpts { json?: boolean; timeoutMs?: number; retries?: number; temperature?: number; signal?: AbortSignal }

export class AIError extends Error { constructor(msg: string, public kind: 'timeout' | 'rate' | 'network' | 'bad' | 'cancel' = 'network') { super(msg); } }

/**
 * Provider chain (pluggable). Each provider is tried in order with its own timeout + retries; the first non-empty answer wins.
 *  1. Your own key (Settings → OpenAI / Gemini), if you added one.
 *  2. PrepNova server proxy (Railway challenge-api /ai/chat) — only if the server has an AI key configured (it has none by default).
 *  3. Pollinations OpenAI-compatible endpoint (free, keyless).
 *  4. Pollinations plain-text endpoint (free, keyless; different route on the same service — a backup, not an independent provider).
 * Never commit API keys to this public repository.
 */
export interface Provider { id: string; label: string; enabled: () => boolean | Promise<boolean>; call: (m: Msg[], o: ChatOpts, signal: AbortSignal) => Promise<string>; tries: number }
export let lastProvider = '';

async function timed<T>(fn: (s: AbortSignal) => Promise<T>, ms: number, outer?: AbortSignal): Promise<T> {
  const c = new AbortController(); let timedOut = false; const t = setTimeout(() => { timedOut = true; c.abort(); }, ms);
  const onOuter = () => c.abort(); outer?.addEventListener('abort', onOuter);
  try { return await fn(c.signal); }
  catch (e) {
    if (e instanceof AIError) throw e;
    if ((e as Error).name === 'AbortError') { if (outer?.aborted) throw new AIError('Stopped.', 'cancel'); if (timedOut) throw new AIError('The AI service took too long to respond.', 'timeout'); }
    throw new AIError('Could not reach the AI service. Check your connection.', 'network');
  } finally { clearTimeout(t); outer?.removeEventListener('abort', onOuter); }
}
const okText = async (r: Response, who: string) => {
  if (r.status === 429) throw new AIError(`${who} is busy (rate limit).`, 'rate');
  if (!r.ok) throw new AIError(`${who} returned an error (${r.status}).`, 'bad');
  const ct = r.headers.get('content-type') || '';
  if (ct.includes('json')) { const j = await r.json(); return String(j.choices?.[0]?.message?.content ?? j.reply ?? ''); }
  return await r.text();
};
let serverOn: Promise<boolean> | null = null;
export const serverAIEnabled = () => (serverOn ||= fetch(API_BASE + '/ai/status').then((r) => (r.ok ? r.json() : { enabled: false })).then((j) => !!j.enabled).catch(() => false));

export const PROVIDERS: Provider[] = [
  { id: 'openai', label: 'OpenAI (your key)', tries: 2, enabled: () => { const s = loadSettings(); return !!s.aiKey && s.aiProvider === 'openai'; }, call: async (messages, o, signal) => {
    const s = loadSettings(); const r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.aiKey}` }, body: JSON.stringify({ model: s.aiModel || 'gpt-4o-mini', messages, temperature: o.temperature ?? 0.6, ...(o.json ? { response_format: { type: 'json_object' } } : {}) }) });
    return okText(r, 'OpenAI'); } },
  { id: 'gemini', label: 'Google Gemini (your key)', tries: 2, enabled: () => { const s = loadSettings(); return !!s.aiKey && s.aiProvider === 'gemini'; }, call: async (messages, o, signal) => {
    const s = loadSettings(); const model = s.aiModel || 'gemini-2.0-flash';
    const sys = messages.filter((m) => m.role === 'system').map((m) => m.content).join('\n');
    const contents = messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(s.aiKey!)}`, { method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents, ...(sys ? { systemInstruction: { parts: [{ text: sys }] } } : {}), generationConfig: { temperature: o.temperature ?? 0.6, ...(o.json ? { responseMimeType: 'application/json' } : {}) } }) });
    if (r.status === 429) throw new AIError('Gemini is busy (rate limit).', 'rate'); if (!r.ok) throw new AIError(`Gemini returned an error (${r.status}).`, 'bad');
    const j = await r.json(); return j.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || '').join('') ?? ''; } },
  { id: 'server', label: 'PrepNova server AI', tries: 1, enabled: serverAIEnabled, call: async (messages, o, signal) => {
    const r = await fetch(API_BASE + '/ai/chat', { method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: messages.map((m) => ({ role: m.role, content: m.content.slice(0, 12000) })), json: !!o.json, temperature: o.temperature ?? 0.6 }) });
    return okText(r, 'PrepNova server AI'); } },
  { id: 'pollinations', label: 'Pollinations (free, no key)', tries: 2, enabled: () => true, call: async (messages, o, signal) => {
    const r = await fetch('https://text.pollinations.ai/openai', { method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages, temperature: o.temperature ?? 0.6, seed: Math.floor(Math.random() * 1e6), ...(o.json ? { response_format: { type: 'json_object' } } : {}), referrer: 'prepnova' }) });
    return okText(r, 'The free AI service'); } },
  { id: 'pollinations-get', label: 'Pollinations backup route (free)', tries: 1, enabled: () => true, call: async (messages, o, signal) => {
    const sys = messages.filter((m) => m.role === 'system').map((m) => m.content).join('\n'); const conv = messages.filter((m) => m.role !== 'system').slice(-6).map((m) => (m.role === 'user' ? 'Student: ' : 'Tutor: ') + m.content).join('\n\n');
    const prompt = (conv + (o.json ? '\n\nReply with JSON only.' : '')).slice(-5000);
    const r = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai&referrer=prepnova&seed=${Math.floor(Math.random() * 1e6)}${sys ? '&system=' + encodeURIComponent(sys.slice(0, 1500)) : ''}${o.json ? '&json=true' : ''}`, { signal });
    return okText(r, 'The free AI backup'); } },
];

/** Ask the AI. Tries every enabled provider in order (with retries and timeouts). Throws AIError if all fail — callers must show that honestly. */
export async function chat(messages: Msg[], o: ChatOpts = {}): Promise<string> {
  let last: unknown = null; const ms = o.timeoutMs ?? 60000;
  for (const p of PROVIDERS) {
    let on = false; try { on = !!(await p.enabled()); } catch { on = false; } if (!on) continue;
    const tries = o.retries != null ? Math.min(o.retries + 1, p.tries) : p.tries;
    for (let i = 0; i < tries; i++) {
      if (o.signal?.aborted) throw new AIError('Stopped.', 'cancel');
      try { const out = (await timed((s) => p.call(messages, o, s), ms, o.signal)).trim(); if (out) { lastProvider = p.label; return out; } last = new AIError('The AI gave an empty reply.', 'bad'); }
      catch (e) { last = e; if ((e as AIError).kind === 'cancel') throw e; if ((e as AIError).kind === 'timeout') break; }
      if (i < tries - 1) await new Promise((res) => setTimeout(res, 900 * (i + 1) + Math.random() * 500));
    }
  }
  const e = last instanceof AIError ? last : new AIError('AI request failed.');
  throw new AIError(`AI is unavailable right now (${e.message.replace(/\.$/, '')}). Nothing was made up — please try again in a minute.`, e.kind);
}
export const providerLabel = () => { const s = loadSettings(); return s.aiKey ? (s.aiProvider === 'openai' ? 'OpenAI (your key)' : s.aiProvider === 'gemini' ? 'Google Gemini (your key)' : 'Pollinations (free)') : 'Free AI (Pollinations, no key) with automatic backup'; };

export function extractJSON<T = unknown>(text: string): T {
  const t = text.replace(/```(?:json)?/gi, '').trim();
  try { return JSON.parse(t) as T; } catch { /* continue */ }
  const s = Math.min(...['{', '['].map((c) => { const i = t.indexOf(c); return i < 0 ? Infinity : i; }));
  const e = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
  if (s !== Infinity && e > s) return JSON.parse(t.slice(s, e + 1)) as T;
  throw new AIError('The AI reply was not valid JSON.', 'bad');
}

interface RawQ { question?: string; q?: string; options?: string[]; answer?: number | string; correct?: number | string; explanation?: string; topic?: string; subtopic?: string; difficulty?: string; shortcut?: string }
/** Validate AI questions strictly: 4 distinct non-empty options, answer resolvable to one option, explanation present. */
export function validateAIQuestions(raw: unknown, subject: string, fallbackTopic: string): Q[] {
  const arr: RawQ[] = Array.isArray(raw) ? raw : (raw as { questions?: RawQ[] })?.questions ?? [];
  const out: Q[] = [];
  for (const x of arr) {
    const q = String(x.question ?? x.q ?? '').trim(); const opts = (x.options ?? []).map((o) => String(o).replace(/^[A-Da-d][).:\-]\s*/, '').trim());
    if (q.length < 8 || opts.length < 4 || opts.some((o) => !o) || new Set(opts.map((o) => o.toLowerCase())).size !== opts.length) continue;
    let ans = -1; const a = x.answer ?? x.correct;
    if (typeof a === 'number') ans = a >= 0 && a < opts.length ? a : a - 1;
    else if (typeof a === 'string') { const s = a.trim(); if (/^[A-Da-d]$/.test(s)) ans = s.toUpperCase().charCodeAt(0) - 65; else if (/^\d$/.test(s)) ans = +s; else ans = opts.findIndex((o) => o.toLowerCase() === s.replace(/^[A-Da-d][).:\-]\s*/, '').toLowerCase()); }
    if (ans < 0 || ans >= opts.length) continue;
    const d = /hard/i.test(x.difficulty || '') ? 3 : /easy/i.test(x.difficulty || '') ? 1 : 2;
    out.push({ id: 'a' + hashStr(q + opts.join('|')).toString(36), subject, topic: (x.topic || fallbackTopic).slice(0, 60), sub: (x.subtopic || x.topic || fallbackTopic).slice(0, 60), d: d as 1 | 2 | 3, q, opts: opts.slice(0, 4), ans: Math.min(ans, 3), exp: [String(x.explanation || 'No explanation provided.')], tip: x.shortcut, src: 'ai' as Q['src'] });
  }
  return out;
}

/**
 * Second-pass answer check: the AI solves each question again WITHOUT seeing the key.
 * A question is kept only if the independent answer matches the key and it is not flagged ambiguous.
 * Returns null if the check itself could not run (then questions stay tagged "not double-checked").
 */
export async function verifyAIQuestions(qs: Q[], signal?: AbortSignal): Promise<{ kept: Q[]; dropped: number } | null> {
  if (!qs.length) return { kept: [], dropped: 0 };
  const list = qs.map((q, i) => `Q${i + 1}. ${q.q}\n` + q.opts.map((o, j) => `${'ABCD'[j]}) ${o}`).join('\n')).join('\n\n');
  try {
    const text = await chat([{ role: 'system', content: 'You are a strict exam answer checker. Solve each question yourself carefully. Output ONLY JSON.' }, { role: 'user', content: `Solve each multiple-choice question independently. If a question has no correct option, more than one correct option, or is unclear, mark it ambiguous.\nReturn JSON: {"answers":[{"n":1,"answer":"A","ambiguous":false}]}\n\n${list}` }], { json: true, timeoutMs: 90000, temperature: 0, signal });
    const j = extractJSON<{ answers?: { n?: number; answer?: string | number; ambiguous?: boolean }[] }>(text); const ans = Array.isArray(j?.answers) ? j.answers : [];
    const kept: Q[] = [];
    qs.forEach((q, i) => {
      const a = ans.find((x) => Number(x.n) === i + 1) ?? ans[i]; if (!a || a.ambiguous) return;
      const v = typeof a.answer === 'number' ? a.answer : /^[A-Da-d]/.test(String(a.answer ?? '').trim()) ? String(a.answer).trim().toUpperCase().charCodeAt(0) - 65 : -1;
      if (v === q.ans) kept.push({ ...q, aiv: 1 });
    });
    return { kept, dropped: qs.length - kept.length };
  } catch (e) { if ((e as AIError).kind === 'cancel') throw e; return null; }
}

export interface AIQResult { questions: Q[]; checked: boolean; dropped: number }
/** Generate AI MCQs, validate format, then double-check the answer key with a second AI pass (drops disagreements). */
export async function aiQuestionsChecked(prompt: string, n: number, level: Level, subject = 'ai'): Promise<AIQResult> {
  const raw = await aiQuestions(prompt, Math.min(30, n + Math.ceil(n / 3)), level, subject);
  const v = await verifyAIQuestions(raw);
  if (!v) return { questions: raw.slice(0, n), checked: false, dropped: 0 };
  return { questions: v.kept.slice(0, n), checked: true, dropped: v.dropped };
}

export async function aiQuestions(prompt: string, n: number, level: Level, subject = 'ai'): Promise<Q[]> {
  const sys = 'You are an expert Indian competitive-exam question setter. Output ONLY JSON. Every question must be factually correct with exactly one correct option. Do not invent current-affairs facts you are unsure of.';
  const user = `Create ${n} multiple-choice questions for: "${prompt}".\nDifficulty: ${level}${level === 'Hard' ? ' (harder than the real exam: multi-step, close options)' : ''}.\nReturn JSON: {"questions":[{"question":"...","options":["A text","B text","C text","D text"],"answer":0,"explanation":"step-by-step solution in simple language","shortcut":"a faster method if any","topic":"...","subtopic":"...","difficulty":"Easy|Moderate|Hard"}]}\nanswer is the 0-based index of the correct option. Exactly 4 options, all different.`;
  const text = await chat([{ role: 'system', content: sys }, { role: 'user', content: user }], { json: true, timeoutMs: 90000 });
  return validateAIQuestions(extractJSON(text), subject, prompt.slice(0, 40));
}

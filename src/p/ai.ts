import { type Q, type Level, hashStr } from './core';
import { loadSettings } from './store';

/**
 * AI provider abstraction.
 * Default: Pollinations (https://text.pollinations.ai) — free, no key, CORS-enabled, rate-limited, best-effort.
 * A paid key can be added later in Settings (stored only in this browser's localStorage), or by changing DEFAULT_PROVIDER.
 * Never commit API keys to this public repository.
 */
export const DEFAULT_PROVIDER: 'pollinations' | 'openai' | 'gemini' = 'pollinations';
export interface Msg { role: 'system' | 'user' | 'assistant'; content: string }
export interface ChatOpts { json?: boolean; timeoutMs?: number; retries?: number; temperature?: number }

export class AIError extends Error { constructor(msg: string, public kind: 'timeout' | 'rate' | 'network' | 'bad' = 'network') { super(msg); } }

async function withTimeout(p: (s: AbortSignal) => Promise<Response>, ms: number): Promise<Response> {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { return await p(c.signal); } catch (e) { if ((e as Error).name === 'AbortError') throw new AIError('The AI service took too long to respond.', 'timeout'); throw new AIError('Could not reach the AI service. Check your connection.', 'network'); } finally { clearTimeout(t); }
}

async function callOnce(messages: Msg[], o: ChatOpts): Promise<string> {
  const s = loadSettings(); const provider = s.aiKey ? s.aiProvider : DEFAULT_PROVIDER; const ms = o.timeoutMs ?? 60000;
  if (provider === 'openai' && s.aiKey) {
    const r = await withTimeout((signal) => fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.aiKey}` }, body: JSON.stringify({ model: s.aiModel || 'gpt-4o-mini', messages, temperature: o.temperature ?? 0.6, ...(o.json ? { response_format: { type: 'json_object' } } : {}) }) }), ms);
    if (r.status === 429) throw new AIError('Rate limited by OpenAI.', 'rate'); if (!r.ok) throw new AIError(`OpenAI error ${r.status}`, 'bad');
    const j = await r.json(); return j.choices?.[0]?.message?.content ?? '';
  }
  if (provider === 'gemini' && s.aiKey) {
    const model = s.aiModel || 'gemini-2.0-flash';
    const sys = messages.filter((m) => m.role === 'system').map((m) => m.content).join('\n');
    const contents = messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
    const r = await withTimeout((signal) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(s.aiKey!)}`, { method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents, ...(sys ? { systemInstruction: { parts: [{ text: sys }] } } : {}), generationConfig: { temperature: o.temperature ?? 0.6, ...(o.json ? { responseMimeType: 'application/json' } : {}) } }) }), ms);
    if (r.status === 429) throw new AIError('Rate limited by Gemini.', 'rate'); if (!r.ok) throw new AIError(`Gemini error ${r.status}`, 'bad');
    const j = await r.json(); return j.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || '').join('') ?? '';
  }
  // Free default: Pollinations OpenAI-compatible endpoint (no key).
  const r = await withTimeout((signal) => fetch('https://text.pollinations.ai/openai', { method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages, temperature: o.temperature ?? 0.6, seed: Math.floor(Math.random() * 1e6), ...(o.json ? { response_format: { type: 'json_object' } } : {}), referrer: 'prepnova' }) }), ms);
  if (r.status === 429) throw new AIError('The free AI service is busy (rate limit). Please wait a minute and try again.', 'rate');
  if (!r.ok) throw new AIError(`The free AI service returned an error (${r.status}).`, 'bad');
  const ct = r.headers.get('content-type') || '';
  if (ct.includes('json')) { const j = await r.json(); return j.choices?.[0]?.message?.content ?? ''; }
  return await r.text();
}

export async function chat(messages: Msg[], o: ChatOpts = {}): Promise<string> {
  const retries = o.retries ?? 2; let last: unknown;
  for (let i = 0; i <= retries; i++) {
    try { const out = (await callOnce(messages, o)).trim(); if (out) return out; last = new AIError('Empty response.', 'bad'); }
    catch (e) { last = e; if ((e as AIError).kind === 'timeout' && i === retries) break; }
    await new Promise((res) => setTimeout(res, 1200 * (i + 1) + Math.random() * 600));
  }
  throw last instanceof Error ? last : new AIError('AI request failed.');
}
export const providerLabel = () => { const s = loadSettings(); return s.aiKey ? (s.aiProvider === 'openai' ? 'OpenAI (your key)' : s.aiProvider === 'gemini' ? 'Google Gemini (your key)' : 'Pollinations (free)') : 'Pollinations (free, no key)'; };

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

export async function aiQuestions(prompt: string, n: number, level: Level, subject = 'ai'): Promise<Q[]> {
  const sys = 'You are an expert Indian competitive-exam question setter. Output ONLY JSON. Every question must be factually correct with exactly one correct option. Do not invent current-affairs facts you are unsure of.';
  const user = `Create ${n} multiple-choice questions for: "${prompt}".\nDifficulty: ${level}${level === 'Hard' ? ' (harder than the real exam: multi-step, close options)' : ''}.\nReturn JSON: {"questions":[{"question":"...","options":["A text","B text","C text","D text"],"answer":0,"explanation":"step-by-step solution in simple language","shortcut":"a faster method if any","topic":"...","subtopic":"...","difficulty":"Easy|Moderate|Hard"}]}\nanswer is the 0-based index of the correct option. Exactly 4 options, all different.`;
  const text = await chat([{ role: 'system', content: sys }, { role: 'user', content: user }], { json: true, timeoutMs: 90000 });
  return validateAIQuestions(extractJSON(text), subject, prompt.slice(0, 40));
}

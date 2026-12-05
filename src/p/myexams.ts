import type { Filter } from './bank';
import { SUBJECTS, topicTree } from './bank';
import { hashStr, type Q, type Level } from './core';
import { matchTopics } from './topicMatch';
import { aiQuestionsChecked, chat, extractJSON } from './ai';
import type { BuildSpec, SpecSection } from './paper';

export interface OwnQ { q: string; opts: string[]; ans: number; exp?: string }
export interface CSection { name: string; count: number; minutes: number; pos: number; neg: number; topics: Filter[]; ai?: string; own?: OwnQ[] }
export interface CustomExam { v: 1; id: string; name: string; instructions: string; opts: 4 | 5; mix: [number, number, number]; timing: 'total' | 'sectional'; minutes: number; sections: CSection[]; createdAt: string; updatedAt: string }

export const newSection = (i: number): CSection => ({ name: `Section ${i + 1}`, count: 20, minutes: 20, pos: 1, neg: 0.25, topics: [] });
export const blankExam = (): CustomExam => ({ v: 1, id: '', name: '', instructions: '', opts: 4, mix: [30, 50, 20], timing: 'total', minutes: 30, sections: [newSection(0)], createdAt: '', updatedAt: '' });
export const totalOf = (e: CustomExam) => e.sections.reduce((a, s) => a + (s.count || 0), 0);
export const durationOf = (e: CustomExam) => (e.timing === 'sectional' ? e.sections.reduce((a, s) => a + (s.minutes || 0), 0) : e.minutes);

const key = (uid: string) => `lp.u.${uid}.myexams`;
export const loadMyExams = (uid: string): CustomExam[] => { try { return JSON.parse(localStorage.getItem(key(uid)) || '[]'); } catch { return []; } };
export function saveMyExam(uid: string, e: CustomExam): CustomExam {
  const now = new Date().toISOString(); const x = { ...e, id: e.id || 'my' + (hashStr(e.name + now) >>> 0).toString(36), createdAt: e.createdAt || now, updatedAt: now };
  const all = loadMyExams(uid).filter((y) => y.id !== x.id); all.unshift(x); localStorage.setItem(key(uid), JSON.stringify(all.slice(0, 100))); return x;
}
export function deleteMyExam(uid: string, id: string) { localStorage.setItem(key(uid), JSON.stringify(loadMyExams(uid).filter((y) => y.id !== id))); }

/** Clamp and clean any config (from storage, a shared link or the AI) into a safe CustomExam. */
export function sanitize(raw: Partial<CustomExam>): CustomExam {
  const b = blankExam(); const num = (v: unknown, lo: number, hi: number, d: number) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
  const subjIds = new Set(SUBJECTS.map((s) => s.id)); const tree = topicTree();
  const secs = (Array.isArray(raw.sections) ? raw.sections : []).slice(0, 10).map((s, i): CSection => ({
    name: String(s?.name || `Section ${i + 1}`).slice(0, 60), count: Math.round(num(s?.count, 1, 200, 20)), minutes: Math.round(num(s?.minutes, 1, 300, 20)), pos: num(s?.pos, 0, 10, 1), neg: num(s?.neg, 0, 10, 0),
    topics: (Array.isArray(s?.topics) ? s.topics : []).filter((f) => f && subjIds.has(f.subject)).map((f) => ({ subject: f.subject, topics: (f.topics || []).filter((t) => (tree[f.subject] || []).some((n) => n.topic === t)).slice(0, 30) })).slice(0, 12),
    ai: s?.ai ? String(s.ai).slice(0, 200) : undefined,
    own: (Array.isArray(s?.own) ? s.own : []).filter((q) => q && q.q && Array.isArray(q.opts) && q.opts.length >= 2 && q.ans >= 0 && q.ans < q.opts.length).slice(0, 200).map((q) => ({ q: String(q.q).slice(0, 2000), opts: q.opts.slice(0, 5).map((o) => String(o).slice(0, 300)), ans: Math.round(q.ans), exp: q.exp ? String(q.exp).slice(0, 2000) : undefined })),
  }));
  const mix = Array.isArray(raw.mix) && raw.mix.length === 3 ? (raw.mix.map((m) => num(m, 0, 100, 0)) as [number, number, number]) : b.mix;
  return { v: 1, id: String(raw.id || ''), name: String(raw.name || '').slice(0, 80), instructions: String(raw.instructions || '').slice(0, 4000), opts: raw.opts === 5 ? 5 : 4, mix: mix[0] + mix[1] + mix[2] ? mix : b.mix, timing: raw.timing === 'sectional' ? 'sectional' : 'total', minutes: Math.round(num(raw.minutes, 1, 600, 30)), sections: secs.length ? secs : b.sections, createdAt: String(raw.createdAt || ''), updatedAt: String(raw.updatedAt || '') };
}

// ---------- own questions (CSV / text) ----------
export const CSV_TEMPLATE = 'question,option_a,option_b,option_c,option_d,option_e,answer,explanation\n"What is 15% of 200?",20,25,30,35,,C,"15/100 × 200 = 30"\n"Capital of Telangana?",Warangal,Hyderabad,Karimnagar,Nizamabad,,B,\n';
function parseCSV(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let f = ''; let q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += c; }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}
/** Parse CSV (template above) or simple text blocks:  Q. text / A) .. / B) .. / Answer: B / Explanation: ..  */
export function parseOwn(text: string): { qs: OwnQ[]; errors: string[] } {
  const qs: OwnQ[] = []; const errors: string[] = []; const t = text.trim(); if (!t) return { qs, errors };
  const letter = (a: string, n: number) => { const s = a.trim().toUpperCase(); const k = /^[A-E]$/.test(s) ? s.charCodeAt(0) - 65 : /^[1-5]$/.test(s) ? +s - 1 : -1; return k < n ? k : -1; };
  if (/^question\s*,/i.test(t) || (t.split('\n')[0].split(',').length >= 5 && !/^\s*(q\.|\d+[.)])/i.test(t))) {
    const rows = parseCSV(t); const body = /^question/i.test(rows[0]?.[0] || '') ? rows.slice(1) : rows;
    body.forEach((r, i) => { const opts = r.slice(1, 6).map((x) => x.trim()).filter(Boolean); const ans = letter(r[6] || '', opts.length);
      if (!r[0]?.trim() || opts.length < 2 || ans < 0 || new Set(opts).size !== opts.length) errors.push(`Row ${i + 2}: needs a question, 2–5 different options and an answer letter.`); else qs.push({ q: r[0].trim(), opts, ans, exp: r[7]?.trim() || undefined }); });
    return { qs, errors };
  }
  const blocks = t.split(/\n\s*\n/);
  blocks.forEach((b, i) => { const lines = b.split('\n').map((l) => l.trim()).filter(Boolean); const opts: string[] = []; let q = ''; let ans = -1; let exp = '';
    for (const l of lines) { const o = /^\(?([A-Ea-e])[).:]\s*(.+)$/.exec(l); const a = /^ans(?:wer)?\s*[:\-]\s*(.+)$/i.exec(l); const e = /^(?:exp|explanation|solution)\s*[:\-]\s*(.+)$/i.exec(l);
      if (a) ans = letter(a[1].replace(/[()]/g, ''), 5); else if (e) exp = e[1]; else if (o && q) opts.push(o[2]); else q += (q ? ' ' : '') + l.replace(/^(q\.?|\d+[.)])\s*/i, ''); }
    if (!q || opts.length < 2 || ans < 0 || ans >= opts.length) errors.push(`Question ${i + 1}: needs options A), B)… and "Answer: X".`); else qs.push({ q, opts, ans, exp: exp || undefined }); });
  return { qs, errors };
}
export const ownToQ = (o: OwnQ, section: string): Q => ({ id: 'o' + (hashStr(o.q + o.opts.join('|')) >>> 0).toString(36), subject: 'custom', topic: section, sub: section, d: 2, q: o.q, opts: o.opts, ans: o.ans, exp: [o.exp || 'Answer provided by the exam creator.'], src: 'bank' });

/** Build a runnable spec. AI sections call the free AI; if it fails, the closest bank topics fill in. */
export async function toSpec(e: CustomExam, level: Level, onNote?: (s: string) => void): Promise<Omit<BuildSpec, 'seen' | 'seed'>> {
  const sections: SpecSection[] = []; const notes: string[] = [];
  for (const s of e.sections) {
    const extra: Q[] = (s.own || []).map((o) => ownToQ(o, s.name)); let from: Filter[] = s.topics.length ? s.topics.map((f) => (f.topics?.length ? f : { subject: f.subject })) : [];
    const need = s.count - extra.length;
    if (s.ai && need > 0) {
      try { onNote?.(`AI is writing and double-checking questions for “${s.name}”…`); const r = await aiQuestionsChecked(s.ai, Math.min(need, 25), level, 'custom'); const ai = r.questions; extra.push(...ai.map((q) => ({ ...q, topic: s.name, sub: q.sub || s.name }))); if (ai.length < Math.min(need, 25)) notes.push(`AI gave ${ai.length} checked questions for “${s.name}”${r.dropped ? ` (${r.dropped} dropped because a second check disagreed with the answer key)` : ''}; the rest are built-in verified questions from the closest topics.`); if (!r.checked && ai.length) notes.push(`AI answers for “${s.name}” could not be double-checked — they are tagged “AI-generated — verify”.`); }
      catch { notes.push(`AI was unavailable for “${s.name}”, so built-in verified questions from the closest topics were used instead.`); }
      if (!from.length) from = matchTopics(s.ai, 6);
    }
    if (!from.length && extra.length < s.count) from = matchTopics(s.name, 6);
    if (!from.length && extra.length < s.count) from = [{ subject: 'quant' }, { subject: 'reasoning' }];
    sections.push({ name: s.name, count: s.count, from, pos: s.pos, neg: s.neg, time: e.timing === 'sectional' ? s.minutes * 60 : undefined, extra });
  }
  return { title: e.name || 'My exam', kind: 'custom', key: 'my:' + (e.id || e.name), level, minutes: durationOf(e), sectional: e.timing === 'sectional', practice: false, sections, mix: e.mix, optCount: e.opts, meta: { examName: e.name || 'My exam', custom: e.instructions || undefined, optCount: e.opts, aiNote: notes.join(' ') || undefined } };
}

/** "Create a mock like TCS NQT with 3 sections…" → builder config (validated). */
export async function aiFill(prompt: string): Promise<CustomExam> {
  const topics = SUBJECTS.map((s) => `${s.id}: ${(topicTree()[s.id] || []).map((t) => t.topic).join('; ')}`).join('\n');
  const sys = 'You design mock-test blueprints. Output ONLY JSON. Use realistic, publicly known patterns; if unsure, make a sensible practice pattern. Do not claim to be official.';
  const user = `Request: "${prompt}"\nAvailable bank topics (subject id: topics):\n${topics}\n\nReturn JSON: {"name":"...","minutes":60,"timing":"total"|"sectional","opts":4|5,"instructions":"short bullet lines","sections":[{"name":"...","count":20,"minutes":20,"pos":1,"neg":0.25,"topics":[{"subject":"quant","topics":["Percentages"]}],"ai":"describe the topic only if no bank topic fits"}]}. Use only subject ids and topic names from the list.`;
  const text = await chat([{ role: 'system', content: sys }, { role: 'user', content: user }], { json: true, timeoutMs: 90000 });
  const raw = extractJSON<Partial<CustomExam>>(text); const e = sanitize(raw);
  e.sections = e.sections.map((s, i) => (s.topics.length || s.ai ? s : { ...s, topics: matchTopics((raw.sections?.[i] as CSection | undefined)?.name || s.name, 5) }));
  return e;
}

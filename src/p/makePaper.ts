import type { BuildSpec } from './paper';
import type { Paper } from './store';
let w: Worker | null = null; let n = 0; const pending = new Map<number, (r: { paper?: Paper; error?: string }) => void>();
function worker(): Worker | null {
  if (w) return w;
  try { w = new Worker(new URL('./paper.worker.ts', import.meta.url), { type: 'module' }); w.onmessage = (e) => { pending.get(e.data.id)?.(e.data); pending.delete(e.data.id); }; w.onerror = () => { w = null; }; } catch { w = null; }
  return w;
}
/** Generate a paper off the main thread (falls back to main thread if workers are unavailable). */
export async function makePaper(spec: BuildSpec): Promise<Paper> {
  const wk = worker();
  if (wk) { const id = ++n; const r = await new Promise<{ paper?: Paper; error?: string }>((res) => { pending.set(id, res); wk.postMessage({ id, spec }); setTimeout(() => { if (pending.has(id)) { pending.delete(id); res({ error: 'timeout' }); } }, 60000); }); if (r.paper) return r.paper; }
  const { buildPaper } = await import('./paper'); return buildPaper(spec);
}

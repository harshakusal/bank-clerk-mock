import { buildPaper, type BuildSpec } from './paper';
self.onmessage = (e: MessageEvent<{ id: number; spec: BuildSpec }>) => {
  try { (self as unknown as Worker).postMessage({ id: e.data.id, paper: buildPaper(e.data.spec) }); }
  catch (err) { (self as unknown as Worker).postMessage({ id: e.data.id, error: String((err as Error)?.message || err) }); }
};

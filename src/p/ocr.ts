// On-device text recognition for "Solve my problem" photos. Loads tesseract.js from a CDN only when used.
// The photo never leaves the browser; only the recognised text is sent to the AI when the user taps Solve.
declare global { interface Window { Tesseract?: { recognize: (img: string | HTMLCanvasElement, lang: string, opts?: { logger?: (m: { status: string; progress: number }) => void }) => Promise<{ data: { text: string; confidence: number } }> } } }
const SRC = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
let loading: Promise<void> | null = null;
function load(): Promise<void> {
  if (window.Tesseract) return Promise.resolve();
  if (!loading) loading = new Promise((res, rej) => { const s = document.createElement('script'); s.src = SRC; s.async = true; s.crossOrigin = 'anonymous'; s.onload = () => res(); s.onerror = () => { loading = null; rej(new Error('Could not load the text-reader. Check your internet connection.')); }; document.head.appendChild(s); });
  return loading;
}
/** Downscale + greyscale + contrast stretch so printed questions read better. */
export async function prepImage(file: Blob, max = 1800): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('That file is not a readable image.')); i.src = url; });
    const k = Math.min(1, max / Math.max(img.width, img.height)); const w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h); const p = d.data; let lo = 255, hi = 0; const g = new Uint8ClampedArray(w * h);
    for (let i = 0; i < g.length; i++) { const v = 0.299 * p[i * 4] + 0.587 * p[i * 4 + 1] + 0.114 * p[i * 4 + 2]; g[i] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
    const span = Math.max(1, hi - lo); for (let i = 0; i < g.length; i++) { const v = ((g[i] - lo) * 255) / span; p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = v; }
    x.putImageData(d, 0, 0); return c;
  } finally { URL.revokeObjectURL(url); }
}
export async function readText(file: Blob, onProgress?: (pct: number, stage: string) => void): Promise<{ text: string; confidence: number }> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose a photo or screenshot (JPG, PNG or WebP).');
  if (file.size > 15 * 1024 * 1024) throw new Error('That image is too large (over 15 MB). Crop it or take a smaller photo.');
  onProgress?.(2, 'Loading text reader'); await load(); const c = await prepImage(file);
  const r = await window.Tesseract!.recognize(c, 'eng', { logger: (m) => { if (m.status === 'recognizing text') onProgress?.(Math.round(10 + m.progress * 90), 'Reading text'); else onProgress?.(8, 'Preparing'); } });
  const text = r.data.text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return { text, confidence: Math.round(r.data.confidence) };
}
export {};

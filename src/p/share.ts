/** Encode/decode JSON into a compact URL-safe string for share links (deflate when available). No user data is added here. */
const toB64u = (bytes: Uint8Array) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const fromB64u = (s: string) => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
async function pipe(data: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> { const out = new Response(new Blob([data]).stream().pipeThrough(stream)); return new Uint8Array(await out.arrayBuffer()); }
export async function encodeShare(obj: unknown): Promise<string> {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream !== 'undefined') { try { return 'z' + toB64u(await pipe(raw, new CompressionStream('deflate-raw'))); } catch { /* fall through */ } }
  return 'j' + toB64u(raw);
}
export async function decodeShare<T>(s: string): Promise<T> {
  const kind = s[0]; let bytes = fromB64u(s.slice(1));
  if (kind === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
  else if (kind !== 'j') throw new Error('Unknown link format');
  return JSON.parse(new TextDecoder().decode(bytes)) as T;
}
export const appUrl = (hash: string) => location.href.split('#')[0] + '#/' + hash;
export async function shareLink(url: string, title: string, text: string): Promise<'shared' | 'copied' | 'failed'> {
  try { if (navigator.share) { await navigator.share({ title, text, url }); return 'shared'; } } catch (e) { if ((e as Error).name === 'AbortError') return 'failed'; }
  try { await navigator.clipboard.writeText(url); return 'copied'; } catch { return 'failed'; }
}
export const waLink = (text: string, url: string) => 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url);
export const tgLink = (text: string, url: string) => 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text);

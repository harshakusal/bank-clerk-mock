/**
 * Anonymous usage analytics → PrepNova API (Railway). No personal data: a random id in localStorage,
 * hash-route views, active time (heartbeats + sendBeacon), a few named events. Never throws, never blocks.
 * Off when: Do Not Track is on, the visitor opened the site with ?notrack (remembered), or on the admin page.
 */
import { API_BASE } from './api';
import { auth } from './store';

const SAFE = /^[A-Za-z0-9_-]{6,40}$/;
function rnd(n = 12) { try { const b = crypto.getRandomValues(new Uint8Array(n)); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); } catch { return Math.random().toString(36).slice(2, 14) + Date.now().toString(36); } }
export function getVid(): string { try { let v = localStorage.getItem('lp.vid'); if (!v || !SAFE.test(v)) { v = rnd(); localStorage.setItem('lp.vid', v); } return v; } catch { return 'nostorage' + rnd(6); } }
const dnt = () => { try { if (navigator.webdriver) return true; return navigator.doNotTrack === '1' || (window as unknown as { doNotTrack?: string }).doNotTrack === '1' || (navigator as unknown as { msDoNotTrack?: string }).msDoNotTrack === '1'; } catch { return false; } };
/** ?notrack (or #/…?notrack) switches ALL analytics and account/result sync off on this device; ?notrack=0 switches it back on. */
function readFlag() { try { const p = new URLSearchParams(location.search); const h = location.hash.includes('?') ? new URLSearchParams(location.hash.split('?')[1]) : null; const v = p.get('notrack') ?? h?.get('notrack') ?? null; if (v === '0') localStorage.removeItem('lp.notrack'); else if (v !== null) localStorage.setItem('lp.notrack', '1'); } catch { /* ignore */ } }
export const notracked = () => { try { if (navigator.webdriver) return true; return localStorage.getItem('lp.notrack') === '1'; } catch { return false; } };
export const anonTrackingOn = () => !dnt() && !notracked();

const isAdmin = () => /^#\/?admin/.test(location.hash);
const routeNow = () => (location.hash.replace(/^#\/?/, '').split('?')[0] || 'landing').slice(0, 120);

function device(): string { const ua = navigator.userAgent; if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 'tablet'; if (/Mobi|iPhone|Android/i.test(ua) || innerWidth < 700) return 'phone'; return 'desktop'; }
function browser(): string { const u = navigator.userAgent; if (/FBAN|FBAV|Instagram/i.test(u)) return 'In-app (Meta)'; if (/EdgA?\//.test(u)) return 'Edge'; if (/OPR\/|Opera/.test(u)) return 'Opera'; if (/SamsungBrowser/.test(u)) return 'Samsung Internet'; if (/Firefox|FxiOS/.test(u)) return 'Firefox'; if (/CriOS|Chrome/.test(u)) return 'Chrome'; if (/Safari/.test(u)) return 'Safari'; return 'Other'; }
function utm() { const q = new URLSearchParams(location.search); if (location.hash.includes('?')) new URLSearchParams(location.hash.split('?')[1]).forEach((v, k) => q.set(k, v)); return { src: q.get('utm_source') || q.get('src') || q.get('ref') || '', med: q.get('utm_medium') || '', cmp: q.get('utm_campaign') || '' }; }
function source(u: { src: string }, ref: string, entry: string): string {
  const s = u.src.toLowerCase(); if (s) return s === 'whatsapp' || s === 'wa' ? 'WhatsApp' : s === 'telegram' || s === 'tg' ? 'Telegram' : u.src.slice(0, 40);
  if (ref) { const h = ref.replace(/^www\./, ''); if (/whatsapp|wa\.me/.test(h)) return 'WhatsApp'; if (/t\.me|telegram/.test(h)) return 'Telegram'; if (/google\./.test(h)) return 'Google'; if (/bing\.|duckduckgo|yahoo\./.test(h)) return 'Search (other)'; if (/facebook|fb\.com|instagram|l\.instagram/.test(h)) return 'Facebook/Instagram'; if (/linkedin|lnkd/.test(h)) return 'LinkedIn'; if (/twitter|t\.co|x\.com/.test(h)) return 'X/Twitter'; if (/youtube|youtu\.be/.test(h)) return 'YouTube'; if (/github/.test(h)) return 'GitHub'; return h.slice(0, 40); }
  return /^challenge/.test(entry) ? 'Challenge link' : 'Direct';
}
function refHost(): string { try { const r = document.referrer; if (!r) return ''; const h = new URL(r).hostname; return h === location.hostname ? '' : h; } catch { return ''; } }

let sid = ''; let meta: Record<string, unknown> | null = null;
function session(): string {
  try { const now = Date.now(); const last = +(sessionStorage.getItem('lp.sid.t') || 0); let s = sessionStorage.getItem('lp.sid') || ''; if (!SAFE.test(s) || now - last > 30 * 60_000) { s = rnd(); sessionStorage.setItem('lp.sid', s); meta = null; } sessionStorage.setItem('lp.sid.t', String(now)); return s; } catch { return sid || (sid = rnd()); }
}
function buildMeta() { const entry = routeNow(); const u = utm(); const ref = refHost(); return { dev: device(), br: browser(), src: source(u, ref, entry), med: u.med, cmp: u.cmp, ref, entry, pwa: matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true }; }

type Ev = { t: 'view'; r: string } | { t: 'time'; r: string; d: number } | { t: 'ev'; n: string; r: string; p?: Record<string, string | number | boolean> };
let buf: Ev[] = []; let timer: number | undefined; let cur = ''; let last = 0; let started = false;

function send(beacon = false) {
  if (!buf.length) return; const e = buf; buf = [];
  try {
    const s = session(); if (!meta) meta = buildMeta(); const u = auth.current();
    const body = JSON.stringify({ vid: getVid(), sid: s, uid: u?.id, m: meta, e });
    const url = API_BASE + '/a/collect';
    if (beacon && navigator.sendBeacon) { if (navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }))) return; }
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body, keepalive: true }).catch(() => { /* silent */ });
  } catch { /* silent */ }
}
function schedule() { if (timer === undefined) timer = window.setTimeout(() => { timer = undefined; send(); }, 900); }
function flushTime() { const now = Date.now(); if (cur && last && document.visibilityState === 'visible') { const d = Math.min(60, Math.round((now - last) / 1000)); if (d >= 1) buf.push({ t: 'time', r: cur, d }); } last = now; }
function onRoute() {
  if (isAdmin()) { flushTime(); cur = ''; send(); return; }
  flushTime(); const r = routeNow(); if (r === cur && started) return; cur = r; started = true; buf.push({ t: 'view', r }); schedule();
}
export function track(name: string, p?: Record<string, string | number | boolean>) {
  try { if (!anonTrackingOn() || isAdmin()) return; buf.push({ t: 'ev', n: name, r: cur || routeNow(), p }); schedule(); } catch { /* silent */ }
}
let inited = false;
export function initTracking() {
  if (inited) return; inited = true;
  try {
    readFlag(); if (!anonTrackingOn()) return;
    last = Date.now(); onRoute();
    addEventListener('hashchange', onRoute);
    setInterval(() => { if (document.visibilityState === 'visible') { flushTime(); send(); } }, 15000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { flushTime(); send(true); } else last = Date.now(); });
    addEventListener('pagehide', () => { flushTime(); send(true); });
    addEventListener('appinstalled', () => track('pwa_install'));
  } catch { /* never break the app */ }
}

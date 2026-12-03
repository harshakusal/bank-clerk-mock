import { useEffect, useRef, useState } from 'react';
type SR = { lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number; start: () => void; stop: () => void; abort: () => void; onresult: ((e: { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string; confidence: number } }[] & { length: number } }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
const Ctor = (): (new () => SR) | null => { const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }; return w.SpeechRecognition || w.webkitSpeechRecognition || null; };
export const sttSupported = () => !!Ctor();
export const ttsSupported = () => typeof speechSynthesis !== 'undefined';

export function useSTT(lang = 'en-IN') {
  const [listening, setListening] = useState(false); const [interim, setInterim] = useState(''); const [error, setError] = useState('');
  const rec = useRef<SR | null>(null); const finalText = useRef(''); const conf = useRef<number[]>([]); const cb = useRef<((t: string, c: number) => void) | null>(null);
  useEffect(() => () => rec.current?.abort(), []);
  function start(onFinal: (text: string, confidence: number) => void) {
    const C = Ctor(); if (!C) { setError('Voice input is not supported in this browser. Use Chrome or Edge, or type instead.'); return; }
    setError(''); finalText.current = ''; conf.current = []; cb.current = onFinal; setInterim('');
    const r = new C(); r.lang = lang; r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
    r.onresult = (e) => { let it = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const res = e.results[i]; if (res.isFinal) { finalText.current += res[0].transcript + ' '; if (res[0].confidence) conf.current.push(res[0].confidence); } else it += res[0].transcript; } setInterim((finalText.current + it).trim()); };
    r.onerror = (e) => { if (e.error !== 'no-speech' && e.error !== 'aborted') setError(e.error === 'not-allowed' ? 'Microphone permission was denied.' : 'Voice error: ' + e.error); };
    r.onend = () => { setListening(false); const t = finalText.current.trim() || interimRef.current; const c = conf.current.length ? conf.current.reduce((a, b) => a + b, 0) / conf.current.length : 0; if (t) cb.current?.(t, c); setInterim(''); };
    rec.current = r; r.start(); setListening(true);
  }
  const interimRef = useRef(''); useEffect(() => { interimRef.current = interim; }, [interim]);
  const stop = () => rec.current?.stop();
  return { listening, interim, error, start, stop, supported: sttSupported() };
}
export function speak(text: string, opts: { rate?: number; lang?: string } = {}) {
  if (!ttsSupported()) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[*_#`]/g, '')); u.rate = opts.rate ?? 1; u.lang = opts.lang ?? 'en-IN';
  const v = speechSynthesis.getVoices().find((x) => x.lang === u.lang) || speechSynthesis.getVoices().find((x) => x.lang.startsWith('en')); if (v) u.voice = v; speechSynthesis.speak(u);
}
export const stopSpeaking = (): void => { if (ttsSupported()) speechSynthesis.cancel(); };

import { useEffect, useState } from 'react';

export type QLang = 'en' | 'te';
const KEY = 'prepnova_qlang';
export const loadQLang = (): QLang => { try { return localStorage.getItem(KEY) === 'te' ? 'te' : 'en'; } catch { return 'en'; } };

/** Shared English | తెలుగు question-language state (remembered on this device). */
export function useQLang(): [QLang, (l: QLang) => void] {
  const [lang, setL] = useState<QLang>(loadQLang);
  useEffect(() => { const f = () => setL(loadQLang()); addEventListener('pn-qlang', f); return () => removeEventListener('pn-qlang', f); }, []);
  const set = (l: QLang) => { try { localStorage.setItem(KEY, l); } catch { /* ignore */ } setL(l); dispatchEvent(new Event('pn-qlang')); };
  return [lang, set];
}

export function QLangToggle({ lang, onChange, className = '' }: { lang: QLang; onChange: (l: QLang) => void; className?: string }) {
  return (
    <div className={'qlang ' + className} role="group" aria-label="Question language" data-qlang-toggle>
      <button type="button" className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => onChange('en')}>English</button>
      <span aria-hidden="true">|</span>
      <button type="button" className={lang === 'te' ? 'on' : ''} aria-pressed={lang === 'te'} onClick={() => onChange('te')} lang="te">తెలుగు</button>
    </div>
  );
}

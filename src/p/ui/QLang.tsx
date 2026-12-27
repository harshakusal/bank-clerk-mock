import { useEffect, useState } from 'react';
import { prefLang } from '../cloud';

export type QLang = 'en' | 'te' | 'hi';
const KEY = 'prepnova_qlang';
const isQLang = (v: unknown): v is QLang => v === 'en' || v === 'te' || v === 'hi';
/** Remembered question language; when the student never chose one, the site language preference (lp.lang) is used. */
export const loadQLang = (): QLang => {
  try { const v = localStorage.getItem(KEY); if (isQLang(v)) return v; } catch { /* ignore */ }
  try { const p = prefLang(); return isQLang(p) ? p : 'en'; } catch { return 'en'; }
};
/** Set the question language from outside the toggle (e.g. starting a Telugu / Hindi medium practice). */
export function saveQLang(l: QLang) { try { localStorage.setItem(KEY, l); } catch { /* ignore */ } dispatchEvent(new Event('pn-qlang')); }

/** Shared English | తెలుగు | हिन्दी question-language state (remembered on this device). */
export function useQLang(): [QLang, (l: QLang) => void] {
  const [lang, setL] = useState<QLang>(loadQLang);
  useEffect(() => { const f = () => setL(loadQLang()); addEventListener('pn-qlang', f); return () => removeEventListener('pn-qlang', f); }, []);
  const set = (l: QLang) => { saveQLang(l); setL(l); };
  return [lang, set];
}

const CHOICES: { id: QLang; label: string }[] = [{ id: 'en', label: 'English' }, { id: 'te', label: 'తెలుగు' }, { id: 'hi', label: 'हिन्दी' }];
export function QLangToggle({ lang, onChange, className = '', langs }: { lang: QLang; onChange: (l: QLang) => void; className?: string; /** languages to offer besides English (default both) */ langs?: ('te' | 'hi')[] }) {
  const list = CHOICES.filter((c) => c.id === 'en' || !langs || langs.includes(c.id));
  return (
    <div className={'qlang ' + className} role="group" aria-label="Question language" data-qlang-toggle>
      {list.map((c, i) => (
        <span key={c.id} style={{ display: 'contents' }}>
          {i > 0 && <span aria-hidden="true">|</span>}
          <button type="button" className={lang === c.id ? 'on' : ''} aria-pressed={lang === c.id} onClick={() => onChange(c.id)} lang={c.id === 'en' ? undefined : c.id} data-qlang={c.id}>{c.label}</button>
        </span>
      ))}
    </div>
  );
}

import { Languages } from 'lucide-react';
import { LANGS, type Lang } from '../cloud';
export default function LangSwitch({ value, onChange, compact }: { value: Lang; onChange: (l: Lang) => void; compact?: boolean }) {
  return <div className="seg lang-seg" role="group" aria-label="Explanation language">{!compact && <span className="lang-ic"><Languages size={15} /></span>}{LANGS.map((l) => <button key={l.id} type="button" className={value === l.id ? 'on' : ''} aria-pressed={value === l.id} onClick={() => onChange(l.id)}>{l.label}</button>)}</div>;
}

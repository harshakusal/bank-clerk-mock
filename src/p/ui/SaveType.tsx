import { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { useApp } from '../ctx';
import { isTypeSaved, toggleSavedType, typeOf } from '../seen';
import type { Q } from '../core';

/** Save this question's type/topic (e.g. Seating Arrangement, Syllogism) to practise it again later with fresh questions. */
export default function SaveTypeBtn({ q, quiet = false }: { q: Q; quiet?: boolean }) {
  const { user, toast } = useApp(); const [on, setOn] = useState(() => isTypeSaved(user.id, q));
  useEffect(() => { const f = () => setOn(isTypeSaved(user.id, q)); f(); addEventListener('lp-qtypes', f); return () => removeEventListener('lp-qtypes', f); }, [q, user.id]);
  const label = typeOf(q).label;
  return <button type="button" className={'bm-btn st-btn' + (on ? ' on' : '') + (quiet ? ' quiet' : '')} data-save-type aria-pressed={on}
    aria-label={on ? `Remove question type ${label} from saved types` : `Save question type ${label}`} title={on ? `Type saved: ${label}` : `Save this question type (${label}) to practise later`}
    onClick={(e) => { e.stopPropagation(); const s = toggleSavedType(user.id, q); toast(s ? `Saved type “${label}” — practise it from your Revision list` : `Removed type “${label}” from saved types`); }}>
    <Layers size={14} />{quiet ? <span className="hide-sm">{on ? 'Type saved' : 'Save type'}</span> : <span>{on ? 'Type saved' : 'Save type'}</span>}</button>;
}

import { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { useApp } from '../ctx';
import { isBookmarked, toggleBookmark } from '../store';
import type { Q } from '../core';

/** Save a question to the Revision list (kept on this device only). */
export default function BookmarkBtn({ q, label = false }: { q: Q; label?: boolean }) {
  const { user, toast } = useApp(); const [on, setOn] = useState(() => isBookmarked(user.id, q.id));
  useEffect(() => { setOn(isBookmarked(user.id, q.id)); const f = () => setOn(isBookmarked(user.id, q.id)); addEventListener('lp-bm', f); return () => removeEventListener('lp-bm', f); }, [q.id, user.id]);
  return <button type="button" className={'bm-btn' + (on ? ' on' : '')} aria-pressed={on} aria-label={on ? 'Remove from revision list' : 'Save to revision list'} title={on ? 'Saved to your revision list' : 'Save to revision list'}
    onClick={(e) => { e.stopPropagation(); const s = toggleBookmark(user.id, q); toast(s ? 'Saved to your Revision list' : 'Removed from Revision list'); }}><Bookmark size={15} fill={on ? 'currentColor' : 'none'} />{label && <span>{on ? 'Saved' : 'Save'}</span>}</button>;
}

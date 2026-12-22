import { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { useApp } from '../ctx';
import { isBookmarked, toggleBookmark } from '../store';
import type { Q } from '../core';

/** Save a question to the Revision list (kept on this device only). */
export default function BookmarkBtn({ q, label = false }: { q: Q; label?: boolean }) {
  const { user, toast } = useApp(); const [on, setOn] = useState(() => isBookmarked(user.id, q.id));
  useEffect(() => { setOn(isBookmarked(user.id, q.id)); const f = () => setOn(isBookmarked(user.id, q.id)); addEventListener('lp-bm', f); return () => removeEventListener('lp-bm', f); }, [q.id, user.id]);
  return <button type="button" className={'bm-btn' + (on ? ' on' : '')} aria-pressed={on} aria-label={on ? 'Saved — remove bookmark' : 'Bookmark this question'} title={on ? 'Saved to your bookmarks' : 'Bookmark this question'}
    onClick={(e) => { e.stopPropagation(); const s = toggleBookmark(user.id, q); toast(s ? 'Bookmarked — find it in Saved Bookmarks on your Dashboard' : 'Bookmark removed'); }}><Bookmark size={15} fill={on ? 'currentColor' : 'none'} />{label && <span>{on ? 'Saved' : 'Save'}</span>}</button>;
}

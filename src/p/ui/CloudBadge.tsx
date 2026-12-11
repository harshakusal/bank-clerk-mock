import { useEffect, useState } from 'react';
import { Cloud, CloudOff, RefreshCw } from 'lucide-react';
import { useApp } from '../ctx';
import { loadSummaries } from '../store';
import { cloudUser, pendingCount, session } from '../cloud';

/** Small account-sync badge for the top bar. Opens the Account page. */
export default function CloudBadge() {
  const { user, tick } = useApp(); const [, force] = useState(0);
  useEffect(() => { const f = () => force((x) => x + 1); addEventListener('lp-cloud', f); addEventListener('lp-cloud-sync', f); addEventListener('online', f); addEventListener('offline', f); return () => { removeEventListener('lp-cloud', f); removeEventListener('lp-cloud-sync', f); removeEventListener('online', f); removeEventListener('offline', f); }; }, []);
  void tick; const cu = cloudUser(); const on = !!session(); const pend = pendingCount(loadSummaries(user.id)); const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const label = offline ? 'Offline' : !on ? 'Guest' : pend ? `${pend} to sync` : 'Synced';
  return <a href="#/account" className={'cloud-badge ' + (offline ? 'off' : on && !pend ? 'ok' : 'warn')} title={cu ? `Signed in as ${cu.email}` : 'Not signed in to PrepNova Cloud — your progress is only on this device'}>{offline ? <CloudOff size={15} /> : pend && on ? <RefreshCw size={15} /> : <Cloud size={15} />}<span>{label}</span></a>;
}

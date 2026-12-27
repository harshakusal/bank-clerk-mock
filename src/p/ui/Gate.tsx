import { useEffect, useState } from 'react';
import { Lock, CheckCircle2 } from 'lucide-react';
import { Modal } from './kit';
import CloudAuth from './CloudAuth';
import { session } from '../cloud';
import { FREE_MOCK_USED_REASON } from '../guestMock';

/** Guests (not signed in to a PrepNova account) can preview the home page and browse exams, but full features need a free account. */
export const isSignedIn = () => !!session();
export function requireAccount(reason = ''): boolean { if (isSignedIn()) return true; dispatchEvent(new CustomEvent('lp-gate', { detail: reason })); return false; }
export function useSignedIn() {
  const [on, setOn] = useState(isSignedIn);
  useEffect(() => { const f = () => setOn(isSignedIn()); addEventListener('lp-gate-close', f); addEventListener('lp-cloud', f); return () => { removeEventListener('lp-gate-close', f); removeEventListener('lp-cloud', f); }; }, []);
  return on;
}
/** Small inline lock shown on gated buttons / nav items while the visitor is a guest. */
export function LockBadge({ text = 'Free account', className = '' }: { text?: string; className?: string }) {
  if (isSignedIn()) return null;
  return <span className={'lock-badge ' + className} title="Sign up free to unlock" aria-label="Locked — sign up free to unlock"><Lock size={12} />{text && <span>{text}</span>}</span>;
}
export const locked = () => !isSignedIn();
const PERKS = ['All 189 real-interface mock tests and practice sets (TCS iON, NTA, OMR, GATE)', 'Real peer rankings and live percentile', 'Cloud sync — continue on any phone or laptop', '20 free AI explanations a day: AI Tutor in English, Telugu or Hindi, Mistake Coach, Doubt Solver and Daily Flashcards'];
export function GateCard({ reason }: { reason?: string }) {
  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="row" style={{ gap: 10 }}><div className="icon-tile" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}><Lock size={20} /></div><div><h2 style={{ margin: 0, fontSize: 21 }}>Create a free account or log in</h2><div className="small muted">{reason === FREE_MOCK_USED_REASON ? <>You have used your one free mock — nice work! Sign up free (about 10 seconds) to keep practising. Your free mock result is saved to your new account.</> : <>{reason || 'This feature'} needs a free PrepNova account. Create one in about 10 seconds to unlock all 189 real-interface mocks, AI Tutor in English, Telugu and Hindi, Live Rank and Mistake Coach.</>}</div></div></div>
      <ul className="list-clean small stack" style={{ gap: 6 }}>{PERKS.map((p) => <li key={p} className="row" style={{ gap: 8, alignItems: 'flex-start' }}><CheckCircle2 size={16} color="var(--ok)" style={{ flex: 'none', marginTop: 2 }} />{p}</li>)}</ul>
      <CloudAuth initial="register" onDone={() => dispatchEvent(new Event('lp-gate-close'))} />
    </div>
  );
}
/** Mounted once in App: opens the gate modal whenever a guest tries a locked feature. */
export function GateHost() {
  const [open, setOpen] = useState(false); const [reason, setReason] = useState('');
  useEffect(() => { const g = (e: Event) => { setReason(String((e as CustomEvent).detail || '')); setOpen(true); }; const c = () => setOpen(false); addEventListener('lp-gate', g); addEventListener('lp-gate-close', c); return () => { removeEventListener('lp-gate', g); removeEventListener('lp-gate-close', c); }; }, []);
  return <Modal open={open} onClose={() => setOpen(false)} width={460}><div className="gate-modal"><GateCard reason={reason} /></div></Modal>;
}
/** Full-page locked state for gated pages. */
export function GatePage({ reason }: { reason: string }) { return <div className="card gate-page" style={{ maxWidth: 520, margin: '10px auto' }}><GateCard reason={reason} /></div>; }

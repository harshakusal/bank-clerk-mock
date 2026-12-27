import { useEffect, useState } from 'react';
import { Gift, Lock, ArrowRight } from 'lucide-react';
import { requireAccount, useSignedIn } from './Gate';
import { freeMockUsed, FREE_MOCK_EVENT } from '../guestMock';

/** Slim strip shown to guests while they browse inside the app. */
export default function GuestBanner() {
  const signed = useSignedIn();
  const [used, setUsed] = useState(freeMockUsed);
  useEffect(() => { const f = () => setUsed(freeMockUsed()); addEventListener(FREE_MOCK_EVENT, f); addEventListener('storage', f); return () => { removeEventListener(FREE_MOCK_EVENT, f); removeEventListener('storage', f); }; }, []);
  if (signed) return null;
  return (
    <div className="guest-bar" role="status">
      {used ? <Lock size={15} className="gb-lock" /> : <Gift size={15} className="gb-lock" />}
      {used
        ? <span className="gb-text"><b>Browsing as Guest</b> · <span className="gb-long">You have used your free mock · Sign up free to keep practising, with AI Tutor &amp; Live Rank</span><span className="gb-short">Free mock used · Sign up free to continue</span></span>
        : <span className="gb-text"><b>Browsing as Guest</b> · <span className="gb-long">Your first full mock is free, no sign-up needed · Sign up free for more mocks, AI Tutor &amp; Live Rank</span><span className="gb-short">1 free mock, no sign-up</span></span>}
      <button type="button" className="gb-btn" onClick={() => requireAccount(used ? 'More mock tests' : 'More mocks, AI Tutor and Live Rank')}>Sign Up Free <ArrowRight size={14} /></button>
    </div>
  );
}

import { Lock, ArrowRight } from 'lucide-react';
import { requireAccount, useSignedIn } from './Gate';

/** Slim strip shown to guests while they browse inside the app. */
export default function GuestBanner() {
  const signed = useSignedIn();
  if (signed) return null;
  return (
    <div className="guest-bar" role="status">
      <Lock size={15} className="gb-lock" />
      <span className="gb-text"><b>Browsing as Guest</b> · <span className="gb-long">Sign up free to unlock full mocks, AI Tutor &amp; Live Rank</span><span className="gb-short">Sign up free to unlock full features</span></span>
      <button type="button" className="gb-btn" onClick={() => requireAccount('Full mocks, AI Tutor and Live Rank')}>Sign Up Free <ArrowRight size={14} /></button>
    </div>
  );
}

import { useState } from 'react';
import { Mail, Lock, User as UserIcon, LogIn } from 'lucide-react';
import { useApp } from '../ctx';
import { auth, loadSummaries, migrateLocal } from '../store';
import { cloudLogin, cloudSignup, syncAll, type CloudError } from '../cloud';
import { EXAMS } from '../exams';

/** Login / Sign-up form for PrepNova Cloud. Links the cloud account to the current profile on this device and uploads its tests. */
export default function CloudAuth({ onDone, initial = 'register' }: { onDone?: (msg: string) => void; initial?: 'login' | 'register' }) {
  const { user, isGuest, setUser, toast } = useApp(); const [mode, setMode] = useState<'login' | 'register'>(initial);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(''); setBusy(true); const f = new FormData(e.currentTarget);
    const name = String(f.get('name') || user.name || '').trim(), email = String(f.get('email')).trim(), pw = String(f.get('password')), target = String(f.get('target') || '');
    try {
      let local = user; const guestSums = isGuest ? loadSummaries('guest') : [];
      const r = mode === 'register' ? await cloudSignup(name, email, pw, target || undefined, isGuest ? undefined : user.id) : await cloudLogin(email, pw, isGuest ? undefined : user.id);
      if (isGuest) { // turn the guest into a real profile on this device and keep their history
        local = auth.list().find((u) => u.email === r.user.email.toLowerCase()) ?? await auth.register(r.user.name, r.user.email, pw, r.user.target_exam || undefined).catch(() => auth.login(r.user.email, pw));
        await auth.login(r.user.email, pw).catch(() => undefined);
        if (guestSums.length) await migrateLocal('guest', local.id).catch(() => 0);
        localStorage.removeItem('lp.guest'); setUser(local);
      }
      const s = await syncAll(loadSummaries(local.id)).catch(() => ({ saved: 0 }));
      const msg = `${mode === 'register' ? 'Account created' : 'Logged in'} · ${r.migrated.attempts + s.saved} test${r.migrated.attempts + s.saved === 1 ? '' : 's'} synced`;
      toast(msg); onDone?.(msg);
    } catch (x) { setErr((x as CloudError).message); } finally { setBusy(false); }
  }
  const ic = { position: 'absolute' as const, left: 12, top: 13, color: 'var(--muted)' };
  return (
    <form className="col" style={{ gap: 12 }} onSubmit={submit}>
      <div className="tabs" style={{ alignSelf: 'flex-start' }}><button type="button" className={mode === 'register' ? 'on' : ''} onClick={() => setMode('register')}>Sign up</button><button type="button" className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')}>Log in</button></div>
      {mode === 'register' && <label className="field">Full name<div style={{ position: 'relative' }}><UserIcon size={16} style={ic} /><input className="input" style={{ paddingLeft: 36 }} name="name" defaultValue={isGuest ? '' : user.name} required autoComplete="name" /></div></label>}
      <label className="field">Email<div style={{ position: 'relative' }}><Mail size={16} style={ic} /><input className="input" style={{ paddingLeft: 36 }} name="email" type="email" defaultValue={isGuest ? '' : user.email} required autoComplete="email" /></div></label>
      <label className="field">Password<div style={{ position: 'relative' }}><Lock size={16} style={ic} /><input className="input" style={{ paddingLeft: 36 }} name="password" type="password" minLength={6} required autoComplete={mode === 'register' ? 'new-password' : 'current-password'} placeholder="At least 6 characters" /></div></label>
      {mode === 'register' && <label className="field">Target exam<select className="select" name="target" defaultValue={EXAMS.find((x) => x.id === 'ibps-rrb-clerk-pre')?.name || ''}><option value="">Choose later</option>{EXAMS.slice(0, 400).map((x) => <option key={x.id}>{x.name}</option>)}</select></label>}
      {err && <div className="note bad small">{err}</div>}
      <button className="btn btn-primary" disabled={busy}><LogIn size={16} />{busy ? 'Please wait…' : mode === 'register' ? 'Create free account & sync' : 'Log in & sync'}</button>
      <p className="tiny muted">Passwords are hashed on the server (bcrypt). Your tests, flashcards and streak are saved to your account so you can continue on any device.</p>
    </form>
  );
}

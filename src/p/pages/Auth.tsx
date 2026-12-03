import { useState } from 'react';
import { GraduationCap, Mail, Lock, User as UserIcon, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { auth, GUEST, type User } from '../store';
import { APP_NAME } from '../ctx';
import { CATEGORIES } from '../exams';

export default function AuthPage({ mode, onDone }: { mode: 'login' | 'register'; onDone: (u: User) => void }) {
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const users = auth.list();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(''); setBusy(true); const f = new FormData(e.currentTarget);
    try { const u = mode === 'register' ? await auth.register(String(f.get('name')), String(f.get('email')), String(f.get('password')), String(f.get('goal') || '')) : await auth.login(String(f.get('email')), String(f.get('password'))); localStorage.removeItem('lp.guest'); onDone(u); }
    catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  }
  return (
    <div className="auth-wrap">
      <div className="auth-art">
        <div className="brand" style={{ padding: 0, color: '#fff' }}><span className="brand-mark" style={{ background: 'rgba(255,255,255,.2)' }}><GraduationCap size={20} /></span>{APP_NAME}</div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ color: '#fff', fontSize: 40 }}>Your exam prep,<br />measured and mastered.</h1>
          <ul className="list-clean mt24" style={{ display: 'grid', gap: 12, fontSize: 15.5 }}>
            {['Unlimited custom mock tests every day', 'Topic-wise Learn → Practice → Conquer', 'Detailed reports with a personal study plan', 'AI English tutor, typing tests & resume checker'].map((t) => <li key={t} className="row"><CheckCircle2 size={18} />{t}</li>)}
          </ul>
        </div>
        <div className="glass small row" style={{ position: 'relative', zIndex: 1 }}><ShieldCheck size={18} />Accounts are stored only on this device with a hashed password. Nothing is uploaded.</div>
      </div>
      <div className="auth-form">
        <div className="auth-card fade">
          <a href="#/" className="brand" style={{ padding: 0, marginBottom: 22 }}><span className="brand-mark"><GraduationCap size={20} /></span>{APP_NAME}</a>
          <h2>{mode === 'register' ? 'Create your free account' : 'Welcome back'}</h2>
          <p className="muted mt8">{mode === 'register' ? 'Takes 10 seconds. Several people can have separate profiles on one device.' : 'Log in to continue your preparation.'}</p>
          <form className="col mt24" style={{ gap: 14 }} onSubmit={submit}>
            {mode === 'register' && <label className="field">Full name<div style={{ position: 'relative' }}><UserIcon size={16} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--muted)' }} /><input className="input" style={{ paddingLeft: 36 }} name="name" placeholder="e.g. Harsha" required autoComplete="name" /></div></label>}
            <label className="field">Email<div style={{ position: 'relative' }}><Mail size={16} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--muted)' }} /><input className="input" style={{ paddingLeft: 36 }} name="email" type="email" placeholder="you@example.com" required autoComplete="email" /></div></label>
            <label className="field">Password<div style={{ position: 'relative' }}><Lock size={16} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--muted)' }} /><input className="input" style={{ paddingLeft: 36 }} name="password" type="password" placeholder="At least 6 characters" required minLength={6} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} /></div></label>
            {mode === 'register' && <label className="field">Preparing for<select className="select" name="goal" defaultValue="Banking">{CATEGORIES.map((c) => <option key={c.id}>{c.id}</option>)}</select></label>}
            {err && <div className="note bad small">{err}</div>}
            <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Log in'} <ArrowRight size={17} /></button>
          </form>
          <div className="divider" />
          <div className="row between small"><span className="muted">{mode === 'register' ? 'Already have an account?' : 'New here?'}</span><a href={mode === 'register' ? '#/login' : '#/register'} className="bold">{mode === 'register' ? 'Log in' : 'Create account'}</a></div>
          <button className="btn btn-ghost mt12" style={{ width: '100%' }} onClick={() => { localStorage.setItem('lp.guest', '1'); onDone(GUEST); }}>Continue as guest</button>
          {mode === 'login' && users.length > 0 && <div className="mt16"><div className="tiny muted bold mb8">PROFILES ON THIS DEVICE</div><div className="row wrap">{users.map((u) => <span key={u.id} className="chip"><span className="avatar" style={{ width: 20, height: 20, fontSize: 11, background: u.color }}>{u.name[0]}</span>{u.email}</span>)}</div></div>}
        </div>
      </div>
    </div>
  );
}

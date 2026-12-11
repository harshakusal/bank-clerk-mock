import { useEffect, useState } from 'react';
import { Cloud, RefreshCw, LogOut, Flame, Target, Users, Save, ShieldCheck } from 'lucide-react';
import { useApp } from '../ctx';
import { loadSummaries, todayKey } from '../store';
import { cloudLogout, cloudUser, pendingCount, pullAttempts, setPrefLang, streakInfo, syncAll, updateProfile, weakTopics, overview, type Lang, type WeakTopic } from '../cloud';
import CloudAuth from '../ui/CloudAuth';
import LangSwitch from '../ui/LangSwitch';
import { EXAMS } from '../exams';
import { accColor } from '../ui/kit';

export default function Account() {
  const { user, toast, refresh } = useApp(); const [, force] = useState(0); const cu = cloudUser();
  const [busy, setBusy] = useState(false); const [weak, setWeak] = useState<WeakTopic[] | null>(null); const [st, setSt] = useState<{ current: number; best: number; active_days: number } | null>(null);
  const [ov, setOv] = useState<{ attempts: number; learners: number; accounts: number } | null>(null);
  useEffect(() => { const f = () => force((x) => x + 1); addEventListener('lp-cloud', f); addEventListener('lp-cloud-sync', f); return () => { removeEventListener('lp-cloud', f); removeEventListener('lp-cloud-sync', f); }; }, []);
  useEffect(() => { overview().then(setOv).catch(() => undefined); if (!cu) return; weakTopics().then((r) => setWeak(r.weak)).catch(() => setWeak([])); streakInfo().then(setSt).catch(() => undefined); }, [cu?.id]); // eslint-disable-line
  const sums = loadSummaries(user.id); const pend = pendingCount(sums);
  async function sync() {
    setBusy(true);
    try {
      const up = await syncAll(sums); const down = await pullAttempts(sums);
      if (down.length) { const k = `lp.u.${user.id}.sum`; const all = [...sums, ...down].sort((a, b) => a.at.localeCompare(b.at)); localStorage.setItem(k, JSON.stringify(all.slice(-600))); refresh(); }
      toast(`Synced · ${up.saved} uploaded, ${down.length} downloaded from your other devices`);
    } catch (e) { toast((e as Error).message); } finally { setBusy(false); }
  }
  async function save(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); const f = new FormData(e.currentTarget); try { await updateProfile({ name: String(f.get('name')), target_exam: String(f.get('target') || '') || null }); toast('Profile saved'); } catch (x) { toast((x as Error).message); } }
  return (
    <div className="stack">
      <div className="page-head"><h1 className="row" style={{ gap: 10 }}><Cloud size={24} color="var(--primary)" />PrepNova account</h1><p className="muted">Sign in once to keep your tests, flashcards, streak and live rank on every device.</p></div>
      {!cu ? <div className="grid g2">
        <div className="card"><CloudAuth onDone={() => force((x) => x + 1)} /></div>
        <div className="card stack" style={{ gap: 10 }}>
          <h3 className="row" style={{ gap: 8 }}><ShieldCheck size={18} color="var(--ok)" />Why sign in?</h3>
          <ul className="list-clean small stack" style={{ gap: 8 }}>
            <li>✔ {sums.length} test{sums.length === 1 ? '' : 's'} on this device get saved to your account (nothing is lost if you clear the browser).</li>
            <li>✔ Real percentile and leaderboard among PrepNova learners.</li>
            <li>✔ 20 AI tutor helps a day (guests get 5).</li>
            <li>✔ Daily flashcards with spaced repetition on any phone.</li>
          </ul>
          {ov && <p className="tiny muted"><Users size={13} style={{ verticalAlign: -2 }} /> So far: {ov.accounts} account{ov.accounts === 1 ? '' : 's'}, {ov.attempts} saved test{ov.attempts === 1 ? '' : 's'} (real numbers from the database).</p>}
        </div>
      </div> : <>
        <div className="card">
          <div className="row between wrap" style={{ gap: 10 }}>
            <div><div className="bold">{cu.name}</div><div className="small muted">{cu.email}</div></div>
            <div className="row wrap" style={{ gap: 8 }}>
              <span className={'badge ' + (pend ? 'b-warn' : 'b-ok')}>{pend ? `${pend} test${pend === 1 ? '' : 's'} waiting to sync` : 'All tests synced'}</span>
              <button className="btn btn-soft btn-sm" onClick={() => void sync()} disabled={busy}><RefreshCw size={14} className={busy ? 'spin' : ''} />Sync now</button>
              <button className="btn btn-ghost btn-sm" onClick={() => { cloudLogout(); toast('Signed out of PrepNova Cloud (data on this device is kept)'); }}><LogOut size={14} />Sign out</button>
            </div>
          </div>
          {localStorage.getItem('lp.cs.last') && <div className="tiny muted mt8">Last full sync: {new Date(localStorage.getItem('lp.cs.last') as string).toLocaleString('en-IN')}</div>}
        </div>
        <div className="grid g3">
          <div className="card kpi-card"><Flame size={20} color="#f97316" /><div><b>{st?.current ?? '–'}</b><span>day streak (best {st?.best ?? '–'})</span></div></div>
          <div className="card kpi-card"><Target size={20} color="var(--primary)" /><div><b>{sums.filter((s) => s.dateKey === todayKey()).length}</b><span>tests today</span></div></div>
          <div className="card kpi-card"><Cloud size={20} color="#0ea5e9" /><div><b>{st?.active_days ?? '–'}</b><span>active study days</span></div></div>
        </div>
        <div className="grid g2">
          <form className="card col" style={{ gap: 12 }} onSubmit={save}>
            <h3>Profile</h3>
            <label className="field">Name<input className="input" name="name" defaultValue={cu.name} required maxLength={60} /></label>
            <label className="field">Target exam<select className="select" name="target" defaultValue={cu.target_exam || ''}><option value="">Not set</option>{EXAMS.map((x) => <option key={x.id}>{x.name}</option>)}</select></label>
            <div className="field">Explanation language<LangSwitch value={cu.language as Lang} onChange={(l) => setPrefLang(l)} /></div>
            <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }}><Save size={15} />Save profile</button>
          </form>
          <div className="card">
            <h3>Weak topics (all your saved tests)</h3>
            {weak === null ? <div className="muted small mt8">Loading…</div> : !weak.length ? <p className="small muted mt8">Take a few tests to see your weak topics here.</p> :
              <div className="stack mt12" style={{ gap: 8 }}>{weak.slice(0, 8).map((w) => <div key={w.subject + w.topic} className="row between small" style={{ gap: 8 }}><span className="flex1" style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{w.topic}</span><span className="tiny muted">{w.attempted} Qs · {w.avg_time_sec}s/Q</span><b style={{ color: accColor(w.accuracy) }}>{w.accuracy}%</b></div>)}
                <a className="btn btn-soft btn-sm mt8" href="#/flashcards" style={{ alignSelf: 'flex-start' }}>Make flashcards for these</a></div>}
          </div>
        </div>
      </>}
    </div>
  );
}

import { useState } from 'react';
import { User, Palette, Sparkles, Database, Shield, Download, Upload, Trash2, CheckCircle2, Plug } from 'lucide-react';
import { useApp } from '../ctx';
import { auth, exportData, importData } from '../store';
import { seenCount, resetRegistry } from '../seen';
import { CATEGORIES } from '../exams';
import { chat, providerLabel } from '../ai';
import { Note } from '../ui/kit';
import StatePicker from '../ui/StatePicker';
import { MapPin } from 'lucide-react';

export default function SettingsPage() {
  const { user, isGuest, settings, setSettings, toast, setUser, logout } = useApp();
  const [name, setName] = useState(user.name); const [goal, setGoal] = useState(user.goal || 'Banking'); const [daily, setDaily] = useState(user.dailyGoal || 10);
  const [prov, setProv] = useState(settings.aiProvider); const [key, setKey] = useState(settings.aiKey || ''); const [model, setModel] = useState(settings.aiModel || '');
  const [seenN, setSeenN] = useState(() => seenCount(user.id));
  const [test, setTest] = useState(''); const [testing, setTesting] = useState(false);
  const saveProfile = () => { if (isGuest) { toast('Create an account to save a profile.'); return; } const u = auth.update({ name: name.trim() || user.name, goal, dailyGoal: Math.max(1, daily) }); if (u) { setUser(u); toast('Profile saved'); } };
  const saveAI = () => { setSettings({ ...settings, aiProvider: prov, aiKey: prov === 'pollinations' ? undefined : key.trim() || undefined, aiModel: model.trim() || undefined }); toast('AI settings saved on this device'); };
  async function testAI() { setTesting(true); setTest(''); try { const r = await chat([{ role: 'user', content: 'Reply with exactly: OK' }], { retries: 0, timeoutMs: 30000 }); setTest('✓ Connected — ' + providerLabel() + ' replied: ' + r.slice(0, 40)); } catch (e) { setTest('✗ ' + (e as Error).message); } finally { setTesting(false); } }
  function doExport() { const blob = new Blob([exportData(user.id)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `prepnova-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); }
  function doImport(f: File) { f.text().then((t) => { try { importData(user.id, t); toast('Backup restored'); } catch (e) { toast((e as Error).message); } }); }
  return (
    <div className="stack" style={{ maxWidth: 900 }}>
      <div className="page-head" style={{ marginBottom: 0 }}><div><h1>Settings</h1><p>Profile, appearance, AI provider and your data.</p></div></div>
      <div className="card"><div className="card-head"><h3><User size={18} />Profile</h3>{isGuest && <span className="badge b-warn">Guest mode</span>}</div>
        {isGuest && <Note kind="warn" style={{ marginBottom: 14 }}>You are using guest mode. <a href="#/register">Create a free account</a> to keep a named profile (stored on this device).</Note>}
        <div className="grid g3"><label className="field">Name<input className="input" value={name} onChange={(e) => setName(e.target.value)} disabled={isGuest} /></label><label className="field">Preparing for<select className="select" value={goal} onChange={(e) => setGoal(e.target.value)} disabled={isGuest}>{CATEGORIES.map((c) => <option key={c.id}>{c.id}</option>)}</select></label><label className="field">Daily test goal<input className="input" type="number" min={1} max={100} value={daily} onChange={(e) => setDaily(+e.target.value || 10)} disabled={isGuest} /></label></div>
        <p className="tiny muted mt8">There is no daily limit — the goal only drives your dashboard ring and streak.</p>
        <button className="btn btn-primary btn-sm mt12" onClick={saveProfile}>Save profile</button>
      </div>
      <div className="card" data-state-settings><div className="card-head"><h3><MapPin size={18} />Your state</h3></div>
        <p className="small muted" style={{ marginBottom: 12 }}>Choose your state to see its exams first in the catalog, dashboard and exam explorer. Saved on this device.</p>
        <StatePicker />
      </div>
      <div className="card"><div className="card-head"><h3><Palette size={18} />Appearance</h3></div>
        <div className="row wrap" style={{ gap: 20 }}><div><div className="small bold mb8">Theme</div><div className="seg"><button className={settings.theme === 'light' ? 'on' : ''} onClick={() => setSettings({ ...settings, theme: 'light' })}>Light</button><button className={settings.theme === 'dark' ? 'on' : ''} onClick={() => setSettings({ ...settings, theme: 'dark' })}>Dark</button></div></div>
          <div><div className="small bold mb8">Text size</div><div className="seg">{[[0.92, 'Small'], [1, 'Normal'], [1.1, 'Large']].map(([v, l]) => <button key={l} className={settings.fontScale === v ? 'on' : ''} onClick={() => setSettings({ ...settings, fontScale: v as number })}>{l}</button>)}</div></div></div>
      </div>
      <div className="card"><div className="card-head"><h3><Sparkles size={18} color="#d946ef" />AI provider</h3><span className="small muted">Now: {providerLabel()}</span></div>
        <div className="grid g3">{([['pollinations', 'Pollinations (free)', 'No key. Free & best-effort; can be slow or rate-limited.'], ['gemini', 'Google Gemini', 'Use your own API key from Google AI Studio.'], ['openai', 'OpenAI', 'Use your own OpenAI API key.']] as const).map(([k, t, d]) => <button key={k} className={'card hover' + (prov === k ? '' : '')} style={{ textAlign: 'left', boxShadow: 'none', borderColor: prov === k ? 'var(--primary)' : undefined, background: prov === k ? 'var(--primary-soft)' : undefined }} onClick={() => setProv(k)}><div className="row between"><b className="small">{t}</b>{prov === k && <CheckCircle2 size={16} color="var(--primary)" />}</div><p className="tiny muted mt8">{d}</p></button>)}</div>
        {prov !== 'pollinations' && <div className="grid g2 mt16"><label className="field">API key<input className="input" type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder={prov === 'gemini' ? 'AIza…' : 'sk-…'} autoComplete="off" /></label><label className="field">Model (optional)<input className="input" value={model} onChange={(e) => setModel(e.target.value)} placeholder={prov === 'gemini' ? 'gemini-2.0-flash' : 'gpt-4o-mini'} /></label></div>}
        {prov !== 'pollinations' && <Note style={{ marginTop: 12 }}>Your key is stored only in this browser (localStorage) and sent only to {prov === 'gemini' ? 'Google' : 'OpenAI'}. It is never uploaded to this site. Don't use a key with high spending limits on a shared computer.</Note>}
        <div className="row mt16"><button className="btn btn-primary btn-sm" onClick={saveAI}>Save</button><button className="btn btn-sm" onClick={testAI} disabled={testing}><Plug size={14} />{testing ? 'Testing…' : 'Test connection'}</button></div>
        {test && <p className="small mt8" style={{ color: test.startsWith('✓') ? 'var(--ok)' : 'var(--bad)' }}>{test}</p>}
      </div>
      <div className="card"><div className="card-head"><h3><Database size={18} />Your data</h3></div>
        <p className="small muted">Everything — tests, reports, mastery, skills — is stored in this browser. Export a backup to move it to another device.</p>
        <div className="row wrap mt12"><button className="btn btn-sm" onClick={doExport}><Download size={14} />Export backup</button><label className="btn btn-sm"><Upload size={14} />Import backup<input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])} /></label>
          {!isGuest && <button className="btn btn-sm btn-danger" onClick={() => { if (confirm('Delete this account and all its data from this device? This cannot be undone.')) { auth.remove(user.id); logout(); } }}><Trash2 size={14} />Delete account</button>}</div>
      </div>
      <div className="card" data-seen-settings><div className="card-head"><h3><Shield size={18} />No-repeat question history</h3><span className="badge b-ok">100% Fresh · No Repeats</span></div>
        <p className="small muted">Every new mock, mini mock and practice test skips questions you have already been served. <b>{seenN.toLocaleString('en-IN')}</b> unique questions seen so far on this device.</p>
        <button className="btn btn-sm mt8" onClick={() => { if (confirm('Reset your seen-question history? Earlier questions may appear again in future mocks.')) { resetRegistry(user.id); setSeenN(0); toast('Seen-question history reset'); } }}>Reset seen history</button>
      </div>
      <div className="card"><div className="card-head"><h3><Shield size={18} />Privacy & honesty</h3></div><ul className="ticks small"><li>Accounts are local to this device; passwords are hashed with PBKDF2 (120,000 rounds). There is no server.</li><li>Text is sent to the AI provider only when you press an AI button (coach, tutor, AI quiz, essay feedback, resume “AI analyze”).</li><li>Built-in question answers are checked by an automated verifier before release. AI-generated questions are labelled.</li><li>This is an independent practice platform, not affiliated with any exam conducting body.</li></ul></div>
    </div>
  );
}

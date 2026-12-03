import { useState } from 'react';
import { Swords, Copy, Send, MessageCircle, Trophy, Crown } from 'lucide-react';
import type { Row } from '../api';
import { Modal } from './kit';
import { useApp } from '../ctx';
import { challengeLink, challengeKey, saveChallenge, fmtDur, winner, type Challenge, type Result } from '../challenge';
import { shareLink, waLink, tgLink } from '../share';

export function ChallengeButton({ make, label = 'Challenge a friend', className = 'btn' }: { make: (name: string) => Challenge | null; label?: string; className?: string }) {
  const { toast, user, isGuest } = useApp(); const [asking, setAsking] = useState(false); const [nm, setNm] = useState(() => (isGuest ? localStorage.getItem('lp.challenge.name') || '' : user.name)); const [link, setLink] = useState(''); const [c, setC] = useState<Challenge | null>(null); const [busy, setBusy] = useState(false);
  const open = async () => {
    if (isGuest && !asking && !localStorage.getItem('lp.challenge.name')) { setAsking(true); return; }
    const name = (nm || user.name).trim(); if (isGuest) localStorage.setItem('lp.challenge.name', name); setAsking(false);
    const ch = make(name); if (!ch) { toast('This test cannot be shared as a challenge.'); return; }
    setBusy(true); try { const r = await challengeLink(ch, name); const c2: Challenge = { ...ch, sid: r.sid }; setLink(r.link); setC(c2); saveChallenge({ key: challengeKey(c2), title: ch.title, link: r.link, chain: ch.chain, at: new Date().toISOString(), role: 'sent', sid: r.sid }); } finally { setBusy(false); }
  };
  const last = c?.chain[c.chain.length - 1];
  const text = last ? `${last.name} challenged you on "${c!.title}": beat ${last.score}/${last.max} in ${fmtDur(last.time)}!` : `Take this test and beat me: "${c?.title}"`;
  return <>
    <button className={className} onClick={open} disabled={busy}><Swords size={16} />{label}</button>
    <Modal open={asking} onClose={() => setAsking(false)} title="Your name">
      <input className="input" value={nm} maxLength={30} autoFocus onChange={(e) => setNm(e.target.value)} placeholder="Shown to your friend" onKeyDown={(e) => { if (e.key === 'Enter' && nm.trim()) open(); }} />
      <button className="btn btn-primary mt12" style={{ width: '100%', justifyContent: 'center' }} disabled={!nm.trim()} onClick={open}><Swords size={16} />Create challenge link</button>
    </Modal>
    <Modal open={!!link} onClose={() => setLink('')} title="Challenge a friend">
      <p className="small muted m0">{text}</p>
      <input className="input mt12 mono" readOnly value={link} onFocus={(e) => e.currentTarget.select()} aria-label="Challenge link" />
      <div className="grid g2 mt12 share-btns">
        <a className="btn" href={waLink(text, link)} target="_blank" rel="noopener"><MessageCircle size={16} />WhatsApp</a>
        <a className="btn" href={tgLink(text, link)} target="_blank" rel="noopener"><Send size={16} />Telegram</a>
        <button className="btn" onClick={async () => { try { await navigator.clipboard.writeText(link); toast('Link copied'); } catch { toast('Copy failed — select the link and copy'); } }}><Copy size={16} />Copy link</button>
        <button className="btn btn-primary" onClick={async () => { const r = await shareLink(link, 'PrepNova challenge', text); if (r === 'copied') toast('Link copied'); }}><Swords size={16} />Share…</button>
      </div>
      <p className="tiny muted mt12 m0">{c?.sid ? <>Friends’ scores show up live in <a href="#/challenges">My challenges → Sent by me</a>. Only names and scores are shared.</> : <>Offline link (server unreachable): it holds the test and your name, score and time only.</>}</p>
    </Modal>
  </>;
}

export function HeadToHead({ them, me }: { them: Result; me: Result }) {
  const w = winner(me, them);
  const row = (label: string, a: string, b: string, better: 'a' | 'b' | 'tie') => <tr><td className="small muted">{label}</td><td className={better === 'a' ? 'bold' : ''} style={{ color: better === 'a' ? 'var(--ok)' : undefined }}>{a}</td><td className={better === 'b' ? 'bold' : ''} style={{ color: better === 'b' ? 'var(--ok)' : undefined }}>{b}</td></tr>;
  const cmp = (x: number, y: number, low = false): 'a' | 'b' | 'tie' => (x === y ? 'tie' : (low ? x < y : x > y) ? 'a' : 'b');
  return (
    <div className="card h2h">
      <div className="row between wrap"><h3 className="row" style={{ gap: 8, margin: 0 }}><Trophy size={18} />Head to head</h3><span className={'badge ' + (w === 'a' ? 'b-ok' : w === 'b' ? 'b-bad' : '')}>{w === 'a' ? 'You won!' : w === 'b' ? `${them.name} won` : 'It’s a tie'}</span></div>
      <div className="table-wrap mt12"><table className="table"><thead><tr><th /><th>You{me.name ? ` (${me.name})` : ''}</th><th>{them.name}</th></tr></thead><tbody>
        {row('Score', `${me.score}/${me.max}`, `${them.score}/${them.max}`, cmp(me.score, them.score))}
        {row('Accuracy', me.accuracy + '%', them.accuracy + '%', cmp(me.accuracy, them.accuracy))}
        {row('Time', fmtDur(me.time), fmtDur(them.time), cmp(me.time, them.time, true))}
        {me.sections.map((s, i) => { const t = them.sections[i]; return t ? row(s.name, `${s.score}/${s.max}`, `${t.score}/${t.max}`, cmp(s.score, t.score)) : null; })}
      </tbody></table></div>
    </div>
  );
}

/** Ranked list of everyone who took the challenge (from the server). */
export function Leaderboard({ rows, meName, compact }: { rows: Row[]; meName?: string; compact?: boolean }) {
  if (!rows.length) return <p className="small muted m0">No results yet. Share the link — scores appear here as friends finish.</p>;
  return (
    <div className="table-wrap"><table className="table lb"><thead><tr><th>#</th><th>Name</th><th>Score</th>{!compact && <th className="acc">Accuracy</th>}<th>Time</th></tr></thead><tbody>
      {rows.map((r) => <tr key={r.rank + r.name + r.at} className={meName && r.name === meName ? 'me' : ''}><td className="bold">{r.rank === 1 ? <Crown size={15} color="#f59e0b" /> : r.rank}</td><td className="bold small">{r.name}{r.owner && <span className="badge b-pri lb-tag">Challenger</span>}</td><td className="mono">{r.score}/{r.max}</td>{!compact && <td className="acc">{r.accuracy}%</td>}<td>{fmtDur(r.time)}</td></tr>)}
    </tbody></table></div>
  );
}

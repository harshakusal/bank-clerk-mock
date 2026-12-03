import { useEffect, useState } from 'react';
import { Swords, Play, Trophy, Clock, Target, RefreshCw, Send, Inbox, Users, Copy } from 'lucide-react';
import { useApp } from '../ctx';
import { useLaunch } from '../launch';
import { readChallenge, challengeKey, saveChallenge, loadChallenges, updateChallenge, fmtDur, winner, type Challenge, type SavedChallenge } from '../challenge';
import { apiGet, apiMine, type Row } from '../api';
import { appUrl } from '../share';
import { Spinner, Empty } from '../ui/kit';
import { Leaderboard } from '../ui/ChallengeUI';

/** Opens a challenge from a server id (?id=) or a self-contained offline link (?c=). */
export function ChallengeOpen({ code, id }: { code: string; id?: string }) {
  const { launch, busy } = useLaunch(); const [c, setC] = useState<Challenge | null>(null); const [rows, setRows] = useState<Row[] | null>(null); const [err, setErr] = useState('');
  useEffect(() => {
    const load: Promise<{ c: Challenge; rows: Row[] | null }> = id
      ? apiGet(id).then((x) => { const p = x.payload; if (p?.v !== 1 || !p.spec?.sections) throw new Error('bad'); return { c: { ...p, sid: x.id }, rows: x.leaderboard }; })
      : readChallenge(code).then((x) => ({ c: x, rows: null }));
    load.then(({ c: x, rows: r }) => { setC(x); setRows(r); const key = challengeKey(x); const prev = loadChallenges().find((s) => s.key === key && s.role === 'received'); saveChallenge({ ...(prev || {}), key, title: x.title, link: location.href, chain: x.chain, at: prev?.at || new Date().toISOString(), role: 'received', sid: x.sid, board: r ?? prev?.board }); })
      .catch((e) => setErr(id && /fetch|abort|Server error/i.test(String(e?.message || e)) ? 'Couldn’t reach the challenge server. Check your connection and try again.' : 'This challenge link is broken, expired or incomplete.'));
  }, [code, id]);
  if (err) return <div className="card"><Empty icon={<Swords size={20} />} title="Can’t open challenge" text={err} /></div>;
  if (!c) return <Spinner label="Opening challenge…" />;
  const last = c.chain[c.chain.length - 1]; const n = c.spec.sections.reduce((a, s) => a + s.count, 0);
  const start = () => launch({ ...c.spec, seen: c.seen, meta: { ...(c.spec.meta || {}), challenge: challengeKey(c) } });
  return (
    <div className="challenge-page">
      {busy && <div className="modal-bg"><div className="modal" style={{ maxWidth: 340 }}><Spinner label="Loading the same test…" /></div></div>}
      <div className="card ch-hero">
        <span className="icon-tile" style={{ width: 52, height: 52 }}><Swords size={24} /></span>
        {last ? <><h1>{last.name} challenged you</h1><p className="ch-beat">Beat <b>{last.score}/{last.max}</b> in <b>{fmtDur(last.time)}</b></p></> : <><h1>You’re challenged</h1><p className="ch-beat">Take this exact test</p></>}
        <div className="row wrap" style={{ justifyContent: 'center', gap: 8 }}><span className="badge b-pri">{c.title}</span><span className="badge"><Target size={12} />{n} Qs</span><span className="badge"><Clock size={12} />{c.spec.minutes ? c.spec.minutes + ' min' : 'Untimed'}</span>{last && <span className="badge">{last.accuracy}% accuracy</span>}</div>
        <button className="btn btn-primary btn-lg mt16" onClick={start}><Play size={17} />Accept challenge</button>
        <p className="tiny muted m0 mt8">Same questions, same order.{c.sid ? ` Your score goes to ${last?.name || 'the challenger'} automatically.` : ''}</p>
      </div>
      {rows && rows.length > 0 && <div className="card mt16"><div className="card-head"><h3><Users size={18} />Leaderboard so far</h3><span className="badge b-ok">Live</span></div><Leaderboard rows={rows} compact /></div>}
      {!rows && c.chain.length > 1 && <div className="card mt16"><div className="small bold mb8">Earlier rounds</div>{c.chain.slice(0, -1).map((r, i) => <div key={i} className="row between small" style={{ padding: '6px 0' }}><span>{r.name}</span><b className="mono">{r.score}/{r.max} · {fmtDur(r.time)}</b></div>)}</div>}
    </div>
  );
}

const href = (c: SavedChallenge) => (c.link.includes('#') ? '#' + c.link.split('#')[1] : c.link);
const fmtDate = (at: string) => new Date(at).toLocaleDateString('en-IN', { dateStyle: 'medium' });

/** "Sent by me": challenges created in this browser, with every friend's result from the server. */
function Sent({ list }: { list: SavedChallenge[] }) {
  const { toast } = useApp(); const [srv, setSrv] = useState<Record<string, Row[]> | null>(null); const [err, setErr] = useState(false); const [tick, setTick] = useState(0);
  useEffect(() => { setErr(false); apiMine().then((xs) => { const m: Record<string, Row[]> = {}; xs.forEach((x) => { m[x.id] = x.leaderboard; updateChallenge(x.id, 'sent', { board: x.leaderboard }); }); setSrv(m); }).catch(() => setErr(true)); }, [tick]);
  if (!list.length) return <div className="card"><Empty icon={<Send size={20} />} title="No challenges sent yet" text="Finish any test and tap “Challenge a friend”." /></div>;
  return (
    <div className="col" style={{ gap: 12 }}>
      <div className="row between"><span className="tiny muted">{err ? 'Offline — showing the last saved results.' : srv ? 'Live from the server.' : 'Loading results…'}</span><button className="btn btn-sm" onClick={() => setTick((t) => t + 1)}><RefreshCw size={14} />Refresh</button></div>
      {list.map((c) => { const rows = (c.sid && srv?.[c.sid]) || c.board || []; const friends = rows.filter((r) => !r.owner).length; return (
        <div key={c.key} className="card ch-item">
          <div className="row between wrap" style={{ gap: 8 }}>
            <div style={{ minWidth: 0 }}><div className="bold">{c.title}</div><div className="tiny muted">Sent {fmtDate(c.at)} · {c.sid ? `${friends} friend${friends === 1 ? '' : 's'} played` : 'Offline link — results can’t sync'}</div></div>
            <button className="btn btn-sm" onClick={async () => { try { await navigator.clipboard.writeText(c.link.startsWith('http') ? c.link : appUrl(c.link)); toast('Link copied'); } catch { toast('Copy failed'); } }}><Copy size={14} />Copy link</button>
          </div>
          {c.sid ? <div className="mt12"><Leaderboard rows={rows} /></div> : c.chain.length > 0 && <div className="tiny muted mt8">Your score: {c.chain[c.chain.length - 1].score}/{c.chain[c.chain.length - 1].max}</div>}
        </div>); })}
    </div>
  );
}

/** "Received": challenges friends sent me, with my result and the leaderboard. */
function Received({ list }: { list: SavedChallenge[] }) {
  if (!list.length) return <div className="card"><Empty icon={<Inbox size={20} />} title="No challenges received" text="When a friend sends you a challenge link, it shows up here." /></div>;
  return (
    <div className="col" style={{ gap: 12 }}>{list.map((c) => { const them = c.chain[c.chain.length - 1]; const w = c.mine && them ? winner(c.mine, them) : null; return (
      <div key={c.key} className="card ch-item">
        <div className="row between wrap" style={{ gap: 8 }}>
          <div style={{ minWidth: 0 }}><div className="bold">{c.title}</div><div className="tiny muted">From {them?.name ?? 'a friend'} · {fmtDate(c.at)}{them ? ` · their score ${them.score}/${them.max}` : ''}{c.mine ? ` · yours ${c.mine.score}/${c.mine.max}` : ' · not taken yet'}</div></div>
          <span className="row" style={{ gap: 6 }}>{w && <span className={'badge ' + (w === 'a' ? 'b-ok' : w === 'b' ? 'b-bad' : '')}><Trophy size={12} />{w === 'a' ? 'You won' : w === 'b' ? 'You lost' : 'Tie'}</span>}<a className={'btn btn-sm' + (c.mine ? '' : ' btn-primary')} href={href(c)}><Play size={14} />{c.mine ? 'Open' : 'Take it'}</a></span>
        </div>
        {c.board && c.board.length > 0 && <div className="mt12"><Leaderboard rows={c.board} meName={c.mine?.name} compact /></div>}
      </div>); })}</div>
  );
}

export default function MyChallenges() {
  const all = loadChallenges(); const [tab, setTab] = useState<'sent' | 'received'>(() => (all.some((c) => c.role === 'sent') || !all.length ? 'sent' : 'received'));
  const sent = all.filter((c) => c.role === 'sent'); const received = all.filter((c) => c.role === 'received');
  return (
    <div className="stack" style={{ maxWidth: 860, margin: '0 auto' }}>
      <div className="page-head"><div><h1>My challenges</h1><p>See who beat whom.</p></div></div>
      <div className="seg" role="tablist"><button role="tab" className={tab === 'sent' ? 'on' : ''} onClick={() => setTab('sent')}><Send size={15} />Sent by me ({sent.length})</button><button role="tab" className={tab === 'received' ? 'on' : ''} onClick={() => setTab('received')}><Inbox size={15} />Received ({received.length})</button></div>
      {tab === 'sent' ? <Sent list={sent} /> : <Received list={received} />}
    </div>
  );
}

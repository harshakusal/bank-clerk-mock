import { useEffect, useState } from 'react';
import { Swords, Play, Trophy, Clock, Target, ChevronRight } from 'lucide-react';
import { useApp } from '../ctx';
import { useLaunch } from '../launch';
import { readChallenge, challengeKey, saveChallenge, loadChallenges, fmtDur, winner, type Challenge } from '../challenge';
import { Spinner, Empty } from '../ui/kit';

export function ChallengeOpen({ code }: { code: string }) {
  const { launch, busy } = useLaunch(); const [c, setC] = useState<Challenge | null>(null); const [err, setErr] = useState('');
  useEffect(() => { readChallenge(code).then((x) => { setC(x); saveChallenge({ key: challengeKey(x), title: x.title, link: location.href, chain: x.chain, at: new Date().toISOString(), role: 'received' }); }).catch(() => setErr('This challenge link is broken or incomplete.')); }, [code]);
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
        <p className="tiny muted m0 mt8">Same questions, same order.</p>
      </div>
      {c.chain.length > 1 && <div className="card mt16"><div className="small bold mb8">Earlier rounds</div>{c.chain.slice(0, -1).map((r, i) => <div key={i} className="row between small" style={{ padding: '6px 0' }}><span>{r.name}</span><b className="mono">{r.score}/{r.max} · {fmtDur(r.time)}</b></div>)}</div>}
    </div>
  );
}

export default function MyChallenges() {
  const list = loadChallenges();
  return (
    <div className="stack" style={{ maxWidth: 820, margin: '0 auto' }}>
      <div className="page-head"><div><h1>My challenges</h1><p>Saved on this device.</p></div></div>
      {!list.length ? <div className="card"><Empty icon={<Swords size={20} />} title="No challenges yet" text="Finish any test and tap “Challenge a friend”." /></div> :
        <div className="col" style={{ gap: 8 }}>{list.map((c) => { const them = c.chain[c.chain.length - 1]; const w = c.mine && them ? winner(c.mine, them) : null; return (
          <a key={c.key + c.role} className="card row between" href={c.link.includes('#') ? '#' + c.link.split('#')[1] : c.link} style={{ color: 'inherit', padding: 14 }}>
            <div style={{ minWidth: 0 }}><div className="bold small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div><div className="tiny muted">{c.role === 'sent' ? 'Sent' : `From ${them?.name ?? 'a friend'}`} · {new Date(c.at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}{them ? ` · ${them.score}/${them.max}` : ''}{c.mine ? ` · you ${c.mine.score}/${c.mine.max}` : ''}</div></div>
            <span className="row" style={{ gap: 6 }}>{w && <span className={'badge ' + (w === 'a' ? 'b-ok' : w === 'b' ? 'b-bad' : '')}><Trophy size={12} />{w === 'a' ? 'Won' : w === 'b' ? 'Lost' : 'Tie'}</span>}<ChevronRight size={16} /></span>
          </a>); })}</div>}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Layers3, Sparkles, RotateCw, Eye, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useApp } from '../ctx';
import { aiFlashcards, dueCards, prefLang, reviewCard, setPrefLang, type Card, type DeckCounts, type Lang } from '../cloud';
import { topicProgress } from '../store';
import LangSwitch from '../ui/LangSwitch';

const GRADES: { g: 'again' | 'hard' | 'good' | 'easy'; label: string; cls: string; hint: string }[] = [
  { g: 'again', label: 'Again', cls: 'fc-again', hint: '10 min' }, { g: 'hard', label: 'Hard', cls: 'fc-hard', hint: 'sooner' }, { g: 'good', label: 'Good', cls: 'fc-good', hint: 'on time' }, { g: 'easy', label: 'Easy', cls: 'fc-easy', hint: 'later' },
];
/** Daily flashcards with SM-2 spaced repetition, stored on the server (works for guests and accounts). */
export default function Flashcards() {
  const { user, toast } = useApp(); const [cards, setCards] = useState<Card[] | null>(null); const [counts, setCounts] = useState<DeckCounts | null>(null);
  const [flip, setFlip] = useState(false); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [topic, setTopic] = useState(''); const [lang, setLang] = useState<Lang>(prefLang()); const [done, setDone] = useState(0);
  const load = () => dueCards().then((r) => { setCards(r.cards); setCounts(r.counts); setErr(''); }).catch((e) => { setErr((e as Error).message); setCards([]); });
  useEffect(() => { void load(); }, []);
  const localWeak = topicProgress(user.id).filter((t) => t.attempted >= 3).sort((a, b) => a.accuracy - b.accuracy).slice(0, 3).map((t) => t.topic);
  async function grade(g: 'again' | 'hard' | 'good' | 'easy') {
    if (!cards?.length) return; const c = cards[0];
    try { const r = await reviewCard(c.id, g); setFlip(false); setDone((d) => d + 1); const rest = cards.slice(1); setCards(g === 'again' ? [...rest, r.card] : rest); setCounts((x) => x && { ...x, due: Math.max(0, x.due - (g === 'again' ? 0 : 1)), reviewed_24h: x.reviewed_24h + 1 }); }
    catch (e) { toast((e as Error).message); }
  }
  async function gen(list: string[]) {
    setBusy(true); setErr('');
    try { const r = await aiFlashcards(list, lang); toast(r.added ? `${r.added} new flashcards added for ${r.topics.join(', ')}` : 'These cards are already in your deck'); await load(); setTopic(''); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  const c = cards?.[0];
  return (
    <div className="stack">
      <div className="page-head"><h1 className="row" style={{ gap: 10 }}><Layers3 size={24} color="var(--primary)" />Daily flashcards</h1><p className="muted">5 minutes a day. Cards you find hard come back sooner; easy ones come back later (SM-2 spaced repetition).</p></div>
      {counts && <div className="row wrap" style={{ gap: 8 }}><span className="badge b-pri">{counts.due} due now</span><span className="badge">{counts.total} in deck</span><span className="badge">{counts.new} new</span><span className="badge b-ok">{counts.mature} mastered</span><span className="badge">{counts.reviewed_24h} reviewed today</span></div>}
      {err && <div className="note warn small"><AlertTriangle size={16} /><div>{err}</div></div>}
      {cards === null ? <div className="card"><div className="row muted"><div className="spinner" />Loading your deck…</div></div> : c ? (
        <div className="card fc-wrap">
          <div className="row between tiny muted"><span>{c.topic} · {c.kind}</span><span>{cards.length} left</span></div>
          <button type="button" className={'fc-card' + (flip ? ' flipped' : '')} onClick={() => setFlip(true)} aria-label={flip ? 'Answer' : 'Show answer'}>
            <div className="fc-front">{c.front}</div>
            {flip ? <div className="fc-back">{c.back}</div> : <div className="fc-tap tiny muted"><Eye size={14} />Tap to show answer</div>}
          </button>
          {flip ? <div className="fc-grades">{GRADES.map((x) => <button key={x.g} className={'btn ' + x.cls} onClick={() => void grade(x.g)}><b>{x.label}</b><span className="tiny">{x.hint}</span></button>)}</div>
            : <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setFlip(true)}>Show answer</button>}
        </div>
      ) : <div className="card row" style={{ gap: 10 }}><CheckCircle2 size={20} color="var(--ok)" /><div className="flex1"><b>{done ? `Great — ${done} card${done === 1 ? '' : 's'} reviewed!` : counts?.total ? 'Nothing due right now.' : 'Your deck is empty.'}</b><div className="small muted">{counts?.total ? 'Come back tomorrow, or add cards for another topic below.' : 'Generate AI flashcards for your weak topics to start.'}</div></div><button className="btn btn-ghost btn-sm" onClick={() => void load()}><RotateCw size={14} /></button></div>}
      <div className="card stack" style={{ gap: 12 }}>
        <div className="row between wrap" style={{ gap: 8 }}><h3 className="row" style={{ gap: 8 }}><Sparkles size={18} color="var(--primary)" />Generate AI flashcards</h3><LangSwitch value={lang} onChange={(l) => { setLang(l); setPrefLang(l); }} compact /></div>
        <button className="btn btn-primary" disabled={busy} onClick={() => void gen(localWeak)} style={{ alignSelf: 'flex-start' }}>{busy ? 'Making cards…' : <><Sparkles size={15} />For my weak topics{localWeak.length ? `: ${localWeak.join(', ')}` : ''}</>}</button>
        <form className="row wrap" style={{ gap: 8 }} onSubmit={(e) => { e.preventDefault(); if (topic.trim()) void gen([topic.trim()]); }}>
          <input className="input flex1" style={{ minWidth: 0 }} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Or type a topic, e.g. Compound interest, Banking awareness" maxLength={80} />
          <button className="btn" disabled={busy || !topic.trim()}>Add cards</button>
        </form>
        <p className="tiny muted">AI-made cards are checked for format, not by a teacher — if one looks wrong, mark it Again and verify in your book.</p>
      </div>
    </div>
  );
}

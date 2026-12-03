import { useMemo } from 'react';
import { Mic, Keyboard, BookOpen, PenLine, Newspaper, MessagesSquare, FileText, Languages, Globe2, ChevronRight, Lightbulb } from 'lucide-react';
import { topicTree } from '../bank';
import { VOCAB, IDIOMS } from '../bank/facts';
import { hashStr } from '../core';
import { todayKey } from '../store';

export default function Skills() {
  const eng = useMemo(() => topicTree().english || [], []);
  const w = VOCAB[hashStr(todayKey()) % VOCAB.length]; const idiom = IDIOMS[hashStr('i' + todayKey()) % IDIOMS.length];
  const cards: [string, React.ReactNode, string, string, string][] = [
    ['tutor', <Mic key="1" />, '#ef4444', 'AI English Tutor', 'Speak or type in role-plays. Live grammar fixes, better phrasing, fluency score.'],
    ['skills/communication', <MessagesSquare key="2" />, '#8b5cf6', 'Communication', 'Emails, interview answers, GD tips and spoken-English drills.'],
    ['skills/typing', <Keyboard key="3" />, '#14b8a6', 'Typing tutor & test', 'Drills, WPM/accuracy tests, SSC and court-style modes, progress chart.'],
    ['skills/reading', <BookOpen key="4" />, '#0ea5e9', 'Reading speed', 'Timed passages with words-per-minute and comprehension questions.'],
    ['skills/writing', <PenLine key="5" />, '#f59e0b', 'Writing practice', 'Essays, letters, emails and précis with word count, timer and AI feedback.'],
    ['skills/current-affairs', <Newspaper key="6" />, '#10b981', 'Current affairs', 'Live headlines from public news feeds (dated) with quick quizzes.'],
    ['learn/gk', <Globe2 key="7" />, '#059669', 'Static GK', 'Verified fact bank — polity, history, geography, economy, science.'],
    ['resume', <FileText key="8" />, '#3b82f6', 'Resume & ATS', 'Check your resume against a job description and build a clean PDF.'],
  ];
  return (
    <div className="stack">
      <div className="page-head" style={{ marginBottom: 0 }}><div><h1>Skills hub</h1><p>Beyond exams: speak confidently, write clearly, type fast, read faster, stay updated and get job-ready. Every session counts toward your streak and analytics.</p></div></div>
      <div className="grid gauto">{cards.map(([to, ic, c, t, d]) => <a key={to} href={'#/' + to} className="card hover" style={{ color: 'inherit' }}><div className="icon-tile" style={{ background: `color-mix(in srgb, ${c} 14%, transparent)`, color: c }}>{ic}</div><h3 className="mt12">{t}</h3><p className="small muted mt8">{d}</p><div className="small bold row mt12" style={{ color: 'var(--primary-text)', gap: 2 }}>Open <ChevronRight size={15} /></div></a>)}</div>
      <div className="grid g3">
        <div className="card span2"><div className="card-head"><h3><Languages size={18} color="#0ea5e9" />English — Learn · Practice · Conquer</h3><a className="small bold" href="#/learn/english">All</a></div><div className="grid g2">{eng.map((t) => <a key={t.topic} href={`#/topic/english/${encodeURIComponent(t.topic)}`} className="row" style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 12, color: 'inherit' }}><div className="flex1"><div className="bold small">{t.topic}</div><div className="tiny muted">{t.subs.slice(0, 3).join(' · ')}</div></div><ChevronRight size={16} className="muted" /></a>)}</div></div>
        <div className="card"><div className="card-head"><h3><Lightbulb size={18} color="#f59e0b" />Today</h3></div><div className="tiny muted bold">WORD OF THE DAY</div><div className="grad-text" style={{ fontFamily: 'var(--display)', fontSize: 26, fontWeight: 800 }}>{w[0]}</div><div className="small">≈ {w[1]} · ≠ {w[2]}</div><div className="divider" /><div className="tiny muted bold">IDIOM OF THE DAY</div><div className="bold mt8">{idiom[0]}</div><div className="small muted">{idiom[1]}</div></div>
      </div>
    </div>
  );
}

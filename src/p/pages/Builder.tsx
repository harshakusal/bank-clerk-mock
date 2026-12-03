import { useMemo, useState } from 'react';
import { Play, ChevronDown, ChevronRight, Check, SlidersHorizontal, Timer, Target, Layers, Info, RotateCcw } from 'lucide-react';
import { SUBJECTS, topicTree, availableCount, type Filter } from '../bank';
import { EXAMS, examById, CATEGORIES } from '../exams';
import { LEVELS, LEVEL_NOTE, type Level } from '../core';
import { Tile, Note, Spinner } from '../ui/kit';
import { useLaunch } from '../launch';
import type { SpecSection } from '../paper';

type Mode = 'exam' | 'practice' | 'graded';
export default function Builder({ examId, preset }: { examId: string; preset: URLSearchParams }) {
  const tree = useMemo(() => topicTree(), []); const { launch, busy } = useLaunch();
  const [exam, setExam] = useState(examId); const ex = examById(exam);
  const [secCounts, setSecCounts] = useState<number[]>(() => ex?.sections.map((s) => s.count) ?? []);
  const [secOn, setSecOn] = useState<boolean[]>(() => ex?.sections.map(() => true) ?? []);
  const [subjects, setSubjects] = useState<string[]>(() => (preset.get('subject') ? [preset.get('subject')!] : ['quant']));
  const [topics, setTopics] = useState<Record<string, string[]>>(() => (preset.get('subject') && preset.get('topic') ? { [preset.get('subject')!]: [preset.get('topic')!] } : {}));
  const [subs, setSubs] = useState<Record<string, string[]>>({});
  const [open, setOpen] = useState<string>(preset.get('subject') || 'quant'); const [exp, setExp] = useState<Record<string, boolean>>({});
  const [count, setCount] = useState(20); const [perSubject, setPerSubject] = useState(true);
  const [level, setLevel] = useState<Level>('Moderate'); const [mode, setMode] = useState<Mode>('exam');
  const [timeMode, setTimeMode] = useState<'auto' | 'custom' | 'exam'>(ex ? 'exam' : 'auto'); const [minutes, setMinutes] = useState(20); const [secPer, setSecPer] = useState(60);
  const [pos, setPos] = useState(ex?.sections[0].pos ?? 1); const [neg, setNeg] = useState(ex?.sections[0].neg ?? 0.25); const [sectional, setSectional] = useState(!!ex?.sectional);
  const [title, setTitle] = useState('');

  const pickExam = (id: string) => { setExam(id); const e = examById(id); setSecCounts(e?.sections.map((s) => s.count) ?? []); setSecOn(e?.sections.map(() => true) ?? []); if (e) { setPos(e.sections[0].pos); setNeg(e.sections[0].neg); setSectional(!!e.sectional); setTimeMode('exam'); } else setTimeMode('auto'); };
  const toggleSubject = (s: string) => { setSubjects((x) => (x.includes(s) ? x.filter((y) => y !== s) : [...x, s])); setOpen(s); };
  const toggleTopic = (s: string, t: string) => setTopics((x) => { const cur = x[s] || []; return { ...x, [s]: cur.includes(t) ? cur.filter((y) => y !== t) : [...cur, t] }; });
  const toggleSub = (k: string, sub: string) => setSubs((x) => { const cur = x[k] || []; return { ...x, [k]: cur.includes(sub) ? cur.filter((y) => y !== sub) : [...cur, sub] }; });
  const filtersFor = (s: string): Filter[] => { const ts = topics[s] || []; if (!ts.length) return [{ subject: s }]; const withSubs = ts.filter((t) => subs[`${s}/${t}`]?.length); const plain = ts.filter((t) => !subs[`${s}/${t}`]?.length); return [...(plain.length ? [{ subject: s, topics: plain }] : []), ...withSubs.map((t) => ({ subject: s, topics: [t], subs: subs[`${s}/${t}`] }))]; };

  const sections: SpecSection[] = useMemo(() => {
    if (ex) return ex.sections.map((s, i) => ({ name: s.name, count: secCounts[i] ?? s.count, from: s.from, time: s.time, pos, neg })).filter((_, i) => secOn[i] && (secCounts[i] ?? 0) > 0);
    if (!subjects.length) return [];
    if (perSubject && subjects.length > 1) { const base = Math.floor(count / subjects.length); return subjects.map((s, i) => ({ name: SUBJECTS.find((x) => x.id === s)!.name, count: base + (i < count % subjects.length ? 1 : 0), from: filtersFor(s), pos, neg })).filter((s) => s.count > 0); }
    return [{ name: subjects.length === 1 ? SUBJECTS.find((x) => x.id === subjects[0])!.name : 'Mixed', count, from: subjects.flatMap(filtersFor), pos, neg }];
  }, [ex, secCounts, secOn, subjects, topics, subs, count, perSubject, pos, neg]); // eslint-disable-line
  const totalQ = sections.reduce((a, s) => a + s.count, 0);
  const examScale = ex ? totalQ / ex.sections.reduce((a, s) => a + s.count, 0) : 1;
  const mins = mode === 'practice' ? 0 : timeMode === 'exam' && ex ? Math.max(1, Math.round(ex.minutes * examScale)) : timeMode === 'custom' ? minutes : Math.max(1, Math.round((totalQ * secPer) / 60));
  const avail = useMemo(() => sections.map((s) => ({ s, a: availableCount(s.from) })), [sections]);
  const short = avail.filter(({ s, a }) => !a.generated && a.curated < s.count);
  const useSectional = !!ex && sectional && timeMode === 'exam' && mode !== 'practice' && secOn.every(Boolean) && examScale === 1;

  function start() {
    const t = title.trim() || (ex ? `${ex.short} · Custom` : `Custom · ${sections.map((s) => s.name).join(' + ')}`);
    launch({ title: t, kind: mode === 'practice' ? 'practice' : 'custom', examId: ex?.id, key: ex ? 'custom:' + ex.id : 'custom:' + subjects.slice().sort().join('+'), level, minutes: mode === 'practice' ? 0 : mins, sectional: useSectional, practice: mode === 'practice', graded: mode === 'graded', engine: !!ex?.engine && examScale === 1 && secOn.every(Boolean), sections: sections.map((s) => ({ ...s, time: useSectional ? s.time : undefined })) });
  }

  return (
    <div>
      {busy && <div className="modal-bg"><div className="modal" style={{ maxWidth: 340 }}><Spinner label="Building your test…" /></div></div>}
      <div className="page-head"><div><h1>Custom test builder</h1><p>Full control: choose an exam pattern or build from any subject, topic and subtopic. Set count, difficulty, timer and marking. No daily limit.</p></div></div>
      <div className="grid g3" style={{ alignItems: 'start' }}>
        <div className="span2 stack">
          <div className="card">
            <div className="card-head"><h3><Layers size={18} />1 · Start from</h3>{exam && <button className="btn btn-ghost btn-sm" onClick={() => pickExam('')}><RotateCcw size={14} />From scratch</button>}</div>
            <select className="select" value={exam} onChange={(e) => pickExam(e.target.value)}>
              <option value="">From scratch — pick subjects & topics</option>
              {CATEGORIES.map((c) => <optgroup key={c.id} label={c.id}>{EXAMS.filter((e) => e.cat === c.id).map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</optgroup>)}
            </select>
            {ex && <div className="mt16 col" style={{ gap: 10 }}>{ex.sections.map((s, i) => (
              <div key={s.name} className="row" style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 12, opacity: secOn[i] ? 1 : 0.5 }}>
                <input type="checkbox" checked={secOn[i]} onChange={() => setSecOn((x) => x.map((v, j) => (j === i ? !v : v)))} aria-label={'Include ' + s.name} />
                <div className="flex1"><div className="bold small">{s.name}</div><div className="tiny muted">{s.time ? `${s.time / 60} min sectional · ` : ''}+{s.pos}/−{s.neg}</div></div>
                <input className="input" type="number" min={1} max={200} style={{ width: 84 }} value={secCounts[i]} onChange={(e) => setSecCounts((x) => x.map((v, j) => (j === i ? Math.max(0, Math.min(200, +e.target.value || 0)) : v)))} aria-label="Questions" />
                <span className="tiny muted">Qs</span>
              </div>))}</div>}
          </div>
          {!ex && <div className="card">
            <div className="card-head"><h3><Target size={18} />2 · Subjects, topics & subtopics</h3><span className="small muted">{subjects.length} selected</span></div>
            <div className="row wrap" style={{ gap: 8 }}>{SUBJECTS.map((s) => <span key={s.id} className={'chip' + (subjects.includes(s.id) ? ' on' : '')} onClick={() => toggleSubject(s.id)}>{subjects.includes(s.id) && <Check size={13} />}{s.name}</span>)}</div>
            <div className="col mt16" style={{ gap: 10 }}>
              {subjects.map((s) => { const info = SUBJECTS.find((x) => x.id === s)!; const isOpen = open === s; const sel = topics[s] || []; return (
                <div key={s} style={{ border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
                  <button className="row" style={{ width: '100%', padding: '12px 14px', background: 'var(--surface-2)', border: 0, cursor: 'pointer', textAlign: 'left' }} onClick={() => setOpen(isOpen ? '' : s)}>
                    <Tile icon={info.icon} color={info.color} size={32} /><div className="flex1"><div className="bold small">{info.name}</div><div className="tiny muted">{sel.length ? `${sel.length} of ${tree[s]?.length} topics` : `All ${tree[s]?.length} topics`}</div></div>{isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  </button>
                  {isOpen && <div style={{ padding: 12 }}>
                    <div className="row mb8"><button className="btn btn-sm btn-ghost" onClick={() => setTopics((x) => ({ ...x, [s]: [] }))}>All topics</button><span className="tiny muted">Tap topics to narrow down; expand a topic to pick subtopics.</span></div>
                    <div className="col" style={{ gap: 6 }}>{(tree[s] || []).map((t) => { const k = `${s}/${t.topic}`; const on = sel.includes(t.topic); return (
                      <div key={t.topic}>
                        <div className="row" style={{ gap: 8 }}>
                          <span className={'chip' + (on ? ' on' : '')} onClick={() => toggleTopic(s, t.topic)}>{on && <Check size={13} />}{t.topic}</span>
                          {t.subs.length > 1 && <button className="btn btn-ghost btn-sm" onClick={() => setExp((x) => ({ ...x, [k]: !x[k] }))}>{exp[k] ? 'Hide' : `${t.subs.length} subtopics`}</button>}
                          {t.gen ? <span className="badge b-ok tiny">∞ fresh</span> : <span className="badge tiny">{t.count} Qs</span>}
                        </div>
                        {exp[k] && <div className="row wrap" style={{ gap: 6, padding: '8px 0 4px 18px' }}>{t.subs.map((sb) => <span key={sb} className={'chip' + ((subs[k] || []).includes(sb) ? ' on' : '')} style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => { if (!on) toggleTopic(s, t.topic); toggleSub(k, sb); }}>{sb}</span>)}</div>}
                      </div>); })}</div>
                  </div>}
                </div>); })}
            </div>
            <div className="divider" />
            <div className="row wrap between"><label className="field" style={{ flex: 1, minWidth: 220 }}>Number of questions: <b style={{ color: 'var(--text)' }}>{count}</b><input type="range" min={5} max={200} step={5} value={count} onChange={(e) => setCount(+e.target.value)} /></label>{subjects.length > 1 && <label className="row small bold"><input type="checkbox" checked={perSubject} onChange={(e) => setPerSubject(e.target.checked)} />One section per subject</label>}</div>
          </div>}
          <div className="card">
            <div className="card-head"><h3><SlidersHorizontal size={18} />{ex ? '2' : '3'} · Difficulty, mode & marking</h3></div>
            <div className="grid g2">
              <div><div className="small bold mb8">Difficulty</div><div className="seg" style={{ width: '100%' }}>{LEVELS.map((l) => <button key={l} className={'flex1' + (level === l ? ' on' : '')} onClick={() => setLevel(l)}>{l}</button>)}</div><p className="tiny muted mt8">{LEVEL_NOTE[level]}</p></div>
              <div><div className="small bold mb8">Mode</div><div className="seg" style={{ width: '100%' }}>{([['exam', 'Exam'], ['practice', 'Practice'], ['graded', 'Easy→Hard']] as const).map(([m, l]) => <button key={m} className={'flex1' + (mode === m ? ' on' : '')} onClick={() => setMode(m)}>{l}</button>)}</div><p className="tiny muted mt8">{mode === 'exam' ? 'Real CBT: timer, palette, review at the end.' : mode === 'practice' ? 'Instant feedback and full solution after each question. Untimed.' : 'Questions get harder as you go. Timed.'}</p></div>
            </div>
            <div className="grid g2 mt16">
              <div><div className="small bold mb8"><Timer size={14} /> Timer</div>
                <div className="seg">{ex && <button className={timeMode === 'exam' ? 'on' : ''} onClick={() => setTimeMode('exam')}>Exam time</button>}<button className={timeMode === 'auto' ? 'on' : ''} onClick={() => setTimeMode('auto')}>Per question</button><button className={timeMode === 'custom' ? 'on' : ''} onClick={() => setTimeMode('custom')}>Custom</button></div>
                <div className="mt8">{timeMode === 'auto' && <label className="row small">Seconds per question <input className="input" type="number" min={10} max={600} style={{ width: 90 }} value={secPer} onChange={(e) => setSecPer(Math.max(10, +e.target.value || 60))} /></label>}{timeMode === 'custom' && <label className="row small">Total minutes <input className="input" type="number" min={1} max={300} style={{ width: 90 }} value={minutes} onChange={(e) => setMinutes(Math.max(1, +e.target.value || 1))} /></label>}{timeMode === 'exam' && ex && <label className="row small"><input type="checkbox" checked={sectional} onChange={(e) => setSectional(e.target.checked)} disabled={!ex.sections.some((s) => s.time)} />Sectional timing {ex.sections.some((s) => s.time) ? '' : '(not used in this exam)'}</label>}</div>
              </div>
              <div><div className="small bold mb8">Marking per question</div>
                <div className="row"><label className="row small">+<input className="input" type="number" step={0.25} min={0.25} max={10} style={{ width: 80 }} value={pos} onChange={(e) => setPos(+e.target.value || 1)} /></label><label className="row small">−<input className="input" type="number" step={0.05} min={0} max={5} style={{ width: 80 }} value={neg} onChange={(e) => setNeg(Math.max(0, +e.target.value || 0))} /></label></div>
                <div className="row wrap mt8" style={{ gap: 6 }}>{[[1, 0, 'No negative'], [1, 0.25, '¼'], [1, 1 / 3, '⅓'], [2, 0.5, 'SSC +2/−0.5'], [4, 1, 'JEE/NEET +4/−1']].map(([p, n, l]) => <span key={l as string} className={'chip' + (pos === p && Math.abs(neg - (n as number)) < 0.001 ? ' on' : '')} style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => { setPos(p as number); setNeg(Math.round((n as number) * 100) / 100); }}>{l}</span>)}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="card" style={{ position: 'sticky', top: 80 }}>
          <div className="card-head"><h3>Your test</h3></div>
          <label className="field">Title (optional)<input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={ex ? ex.short + ' · Custom' : 'e.g. Percentages drill'} /></label>
          <div className="col mt16" style={{ gap: 8 }}>{sections.map((s) => <div key={s.name} className="row between small"><span className="muted" style={{ maxWidth: 190, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</span><b>{s.count} Qs</b></div>)}</div>
          <div className="divider" />
          <div className="grid g2" style={{ gap: 10 }}>
            <div><div className="tiny muted bold">QUESTIONS</div><div className="bold" style={{ fontSize: 22 }}>{totalQ}</div></div>
            <div><div className="tiny muted bold">TIME</div><div className="bold" style={{ fontSize: 22 }}>{mode === 'practice' ? '∞' : `${mins}m`}</div></div>
            <div><div className="tiny muted bold">MAX MARKS</div><div className="bold" style={{ fontSize: 22 }}>{Math.round(totalQ * pos * 100) / 100}</div></div>
            <div><div className="tiny muted bold">LEVEL</div><div className="bold" style={{ fontSize: 22 }}>{level}</div></div>
          </div>
          {short.length > 0 && <Note kind="warn" style={{ marginTop: 14 }}>{short.map(({ s, a }) => `${s.name}: only ${a.curated} unique questions available`).join('; ')}. The test will include what is available.</Note>}
          {!ex && <p className="tiny muted mt12 row"><Info size={13} />Unseen questions are preferred automatically.</p>}
          <button className="btn btn-primary btn-lg mt16" style={{ width: '100%' }} disabled={!totalQ || busy} onClick={start}><Play size={17} />Start test</button>
        </div>
      </div>
    </div>
  );
}

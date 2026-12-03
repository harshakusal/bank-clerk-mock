import { useEffect, useMemo, useState } from 'react';
import { WandSparkles, Plus, Trash, ChevronLeft, ChevronRight, Save, Play, Share2, Upload, Download, X, Check } from 'lucide-react';
import { useApp } from '../ctx';
import { SUBJECTS, topicTree, subjectName } from '../bank';
import { LEVELS, type Level } from '../core';
import { Spinner, Note } from '../ui/kit';
import Md from '../ui/Md';
import { useLaunch } from '../launch';
import { encodeShare, decodeShare, appUrl, shareLink } from '../share';
import { blankExam, newSection, sanitize, saveMyExam, loadMyExams, totalOf, durationOf, parseOwn, CSV_TEMPLATE, toSpec, aiFill, type CustomExam, type CSection } from '../myexams';

const STEPS = ['Basics', 'Sections', 'Own questions', 'Review'];
export default function CreateExam({ cfg, edit }: { cfg: string; edit: string }) {
  const { user, toast, nav } = useApp(); const { launch, busy } = useLaunch(); const tree = useMemo(() => topicTree(), []);
  const [e, setE] = useState<CustomExam>(blankExam); const [step, setStep] = useState(0); const [prompt, setPrompt] = useState(''); const [working, setWorking] = useState(''); const [level, setLevel] = useState<Level>('Moderate');
  const [own, setOwn] = useState(''); const [ownSec, setOwnSec] = useState(0); const [ownErr, setOwnErr] = useState<string[]>([]); const [preview, setPreview] = useState(false);
  useEffect(() => {
    if (edit) { const x = loadMyExams(user.id).find((y) => y.id === edit); if (x) setE(x); }
    else if (cfg) decodeShare<Partial<CustomExam>>(cfg).then((x) => { setE({ ...sanitize(x), id: '', createdAt: '' }); toast('Shared exam loaded — save it to keep a copy'); }).catch(() => toast('That share link is broken.'));
  }, [cfg, edit]); // eslint-disable-line
  const up = (p: Partial<CustomExam>) => setE((x) => ({ ...x, ...p }));
  const upSec = (i: number, p: Partial<CSection>) => setE((x) => ({ ...x, sections: x.sections.map((s, j) => (j === i ? { ...s, ...p } : s)) }));
  const fill = async () => { if (!prompt.trim()) return; setWorking('AI is drafting your exam…'); try { const x = await aiFill(prompt); setE((cur) => ({ ...x, id: cur.id, createdAt: cur.createdAt })); toast('Draft ready — check each step'); setStep(1); } catch (err) { toast((err as Error).message || 'AI is busy. Try again.'); } finally { setWorking(''); } };
  const save = () => { if (!e.name.trim()) { toast('Give your exam a name'); setStep(0); return null; } const x = saveMyExam(user.id, e); setE(x); toast('Saved to My Exams'); return x; };
  const start = async () => { const x = save(); if (!x) return; setWorking('Building your paper…'); try { const spec = await toSpec(x, level, (m) => setWorking(m)); setWorking(''); await launch(spec); } catch (err) { toast((err as Error).message); } finally { setWorking(''); } };
  const share = async () => { let cfgObj: CustomExam = { ...e, id: '', createdAt: '', updatedAt: '' }; let code = await encodeShare(cfgObj); let dropped = false;
    if (code.length > 12000) { cfgObj = { ...cfgObj, sections: cfgObj.sections.map((s) => ({ ...s, own: undefined })) }; code = await encodeShare(cfgObj); dropped = true; }
    const url = appUrl('create?cfg=' + code); const r = await shareLink(url, e.name || 'My exam', `Try my mock test "${e.name}"`); toast(dropped ? 'Link ready (own questions were too many to include)' : r === 'copied' ? 'Share link copied' : r === 'shared' ? 'Shared' : 'Could not share'); };
  const addOwn = () => { const { qs, errors } = parseOwn(own); setOwnErr(errors.slice(0, 6)); if (qs.length) { upSec(ownSec, { own: [...(e.sections[ownSec].own || []), ...qs] }); toast(`${qs.length} question${qs.length > 1 ? 's' : ''} added`); setOwn(''); } };
  const tpl = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([CSV_TEMPLATE], { type: 'text/csv' })); a.download = 'prepnova-questions-template.csv'; a.click(); };
  const total = totalOf(e); const dur = durationOf(e); const mixSum = e.mix[0] + e.mix[1] + e.mix[2] || 1;

  return (
    <div className="stack create">
      {(working || busy) && <div className="modal-bg"><div className="modal" style={{ maxWidth: 360 }}><Spinner label={working || 'Building your paper…'} /></div></div>}
      <div className="page-head"><div><h1>{edit ? 'Edit exam' : 'Create your own exam'}</h1><p>Any exam, your pattern.</p></div><a className="btn" href="#/my-exams">My Exams</a></div>
      <div className="steps" role="tablist">{STEPS.map((s, i) => <button key={s} role="tab" aria-selected={step === i} className={'step' + (step === i ? ' on' : '') + (i < step ? ' done' : '')} onClick={() => setStep(i)}><span className="num">{i < step ? <Check size={13} /> : i + 1}</span><span className="lbl-s">{s}</span></button>)}</div>

      {step === 0 && <>
        <div className="card">
          <div className="card-head"><h3 className="row" style={{ gap: 8 }}><WandSparkles size={18} />Describe it to AI</h3></div>
          <div className="row ai-row"><input className="input flex1" value={prompt} onChange={(x) => setPrompt(x.target.value)} placeholder="e.g. Mock like TCS NQT with 3 sections, 90 min" onKeyDown={(x) => { if (x.key === 'Enter') fill(); }} /><button className="btn btn-primary" onClick={fill} disabled={!prompt.trim()}>Fill</button></div>
        </div>
        <div className="card col" style={{ gap: 16 }}>
          <label className="field">Exam name<input className="input" value={e.name} maxLength={80} onChange={(x) => up({ name: x.target.value })} placeholder="e.g. Infosys placement test" /></label>
          <label className="field">Instructions (optional)<textarea className="input" rows={4} value={e.instructions} onChange={(x) => up({ instructions: x.target.value })} placeholder={'- Calculators not allowed\n- **Read each question carefully**'} /></label>
          <div className="tiny muted" style={{ marginTop: -8 }}>Use **bold**, *italic* and “- ” for bullets.</div>
          <div className="grid g2">
            <div className="field">Options per question<div className="seg">{[4, 5].map((n) => <button key={n} className={e.opts === n ? 'on' : ''} onClick={() => up({ opts: n as 4 | 5 })}>{n}</button>)}</div></div>
            <div className="field">Timing<div className="seg">{(['total', 'sectional'] as const).map((t) => <button key={t} className={e.timing === t ? 'on' : ''} onClick={() => up({ timing: t })}>{t === 'total' ? 'One timer' : 'Per section (locked)'}</button>)}</div></div>
          </div>
          {e.timing === 'total' && <label className="field">Total time (minutes)<input className="input" type="number" min={1} max={600} value={e.minutes} onChange={(x) => up({ minutes: +x.target.value || 1 })} /></label>}
          <div className="field">Difficulty mix
            <div className="grid g3">{(['Easy', 'Moderate', 'Hard'] as const).map((l, i) => <label key={l} className="field tiny">{l} · {Math.round((e.mix[i] / mixSum) * 100)}%<input type="range" min={0} max={100} step={5} value={e.mix[i]} onChange={(x) => { const m = e.mix.slice() as [number, number, number]; m[i] = +x.target.value; up({ mix: m }); }} /></label>)}</div>
          </div>
        </div>
      </>}

      {step === 1 && <>
        {e.sections.map((s, i) => (
          <div key={i} className="card col sec-card" style={{ gap: 12 }}>
            <div className="row between"><b>Section {i + 1}</b>{e.sections.length > 1 && <button className="btn btn-ghost btn-icon" aria-label="Remove section" onClick={() => up({ sections: e.sections.filter((_, j) => j !== i) })}><Trash size={16} /></button>}</div>
            <label className="field">Name<input className="input" value={s.name} maxLength={60} onChange={(x) => upSec(i, { name: x.target.value })} /></label>
            <div className="grid g4 sec-nums">
              <label className="field">Questions<input className="input" type="number" min={1} max={200} value={s.count} onChange={(x) => upSec(i, { count: Math.max(1, +x.target.value || 1) })} /></label>
              {e.timing === 'sectional' && <label className="field">Minutes<input className="input" type="number" min={1} max={300} value={s.minutes} onChange={(x) => upSec(i, { minutes: Math.max(1, +x.target.value || 1) })} /></label>}
              <label className="field">+ Marks<input className="input" type="number" step="0.25" min={0} value={s.pos} onChange={(x) => upSec(i, { pos: +x.target.value || 0 })} /></label>
              <label className="field">− Marks<input className="input" type="number" step="0.25" min={0} value={s.neg} onChange={(x) => upSec(i, { neg: +x.target.value || 0 })} /></label>
            </div>
            <TopicPicker value={s.topics} tree={tree} onChange={(t) => upSec(i, { topics: t })} />
            <label className="field">Or describe a topic for AI (optional)<input className="input" value={s.ai || ''} maxLength={200} onChange={(x) => upSec(i, { ai: x.target.value || undefined })} placeholder="e.g. Java OOP output questions" /></label>
            {(s.own?.length ?? 0) > 0 && <div className="tiny muted">{s.own!.length} of your own questions included.</div>}
          </div>
        ))}
        <button className="btn" onClick={() => up({ sections: [...e.sections, newSection(e.sections.length)] })}><Plus size={16} />Add section</button>
      </>}

      {step === 2 && <div className="card col" style={{ gap: 12 }}>
        <div className="row between wrap"><b>Add your own questions</b><button className="btn btn-sm" onClick={tpl}><Download size={15} />CSV template</button></div>
        <label className="field">Add to<select className="input" value={ownSec} onChange={(x) => setOwnSec(+x.target.value)}>{e.sections.map((s, i) => <option key={i} value={i}>{s.name} ({s.own?.length || 0} added)</option>)}</select></label>
        <textarea className="input mono" rows={8} value={own} onChange={(x) => setOwn(x.target.value)} placeholder={'Paste CSV, or text like:\n\nQ. What is 2 + 2?\nA) 3\nB) 4\nC) 5\nD) 6\nAnswer: B\nExplanation: 2 + 2 = 4'} />
        <div className="row wrap"><label className="btn"><Upload size={16} />Upload .csv / .txt<input type="file" accept=".csv,.txt,text/csv,text/plain" hidden onChange={async (x) => { const f = x.target.files?.[0]; if (f) setOwn(await f.text()); }} /></label><button className="btn btn-primary" onClick={addOwn} disabled={!own.trim()}><Plus size={16} />Add questions</button></div>
        {ownErr.length > 0 && <Note>{ownErr.join(' ')}</Note>}
        {e.sections.some((s) => s.own?.length) && <div className="col" style={{ gap: 4 }}>{e.sections.map((s, i) => s.own?.length ? <div key={i} className="row between small"><span>{s.name}: {s.own.length} own</span><button className="btn btn-ghost btn-sm" onClick={() => upSec(i, { own: [] })}><X size={14} />Remove</button></div> : null)}</div>}
        <p className="tiny muted m0">Optional. Your questions are used first; the rest come from the bank.</p>
      </div>}

      {step === 3 && <>
        <div className="card">
          <h2 style={{ margin: 0 }}>{e.name || 'Untitled exam'}</h2>
          <div className="row wrap mt8" style={{ gap: 8 }}><span className="badge b-pri">{total} Qs</span><span className="badge">{dur} min{e.timing === 'sectional' ? ' · sectional' : ''}</span><span className="badge">{e.opts} options</span><span className="badge">Mix {e.mix.map((m) => Math.round((m / mixSum) * 100)).join('/')}</span></div>
          <div className="table-wrap mt12"><table className="table"><thead><tr><th>Section</th><th>Qs</th>{e.timing === 'sectional' && <th>Min</th>}<th>Marks</th><th>Source</th></tr></thead><tbody>{e.sections.map((s, i) => <tr key={i}><td className="bold small">{s.name}</td><td>{s.count}</td>{e.timing === 'sectional' && <td>{s.minutes}</td>}<td>+{s.pos} / −{s.neg}</td><td className="tiny">{[s.topics.length ? s.topics.map((f) => subjectName(f.subject) + (f.topics?.length ? ` (${f.topics.length})` : '')).join(', ') : '', s.ai ? 'AI: ' + s.ai : '', s.own?.length ? `${s.own.length} own` : ''].filter(Boolean).join(' · ') || 'Auto from name'}</td></tr>)}</tbody></table></div>
          {e.instructions && <><button className="btn btn-ghost btn-sm mt8" onClick={() => setPreview(!preview)}>{preview ? 'Hide' : 'Preview'} instructions</button>{preview && <div className="card mt8"><Md text={e.instructions} /></div>}</>}
        </div>
        <div className="card">
          <div className="small bold mb8">Difficulty for questions from the bank</div>
          <div className="seg" style={{ width: '100%' }}>{LEVELS.map((l) => <button key={l} className={'flex1' + (level === l ? ' on' : '')} onClick={() => setLevel(l)}>{l}</button>)}</div>
          <div className="tiny muted mt8">Your mix ({e.mix.map((m) => Math.round((m / mixSum) * 100)).join('/')}) is applied; this sets AI questions.</div>
          <div className="grid g3 mt16 review-btns">
            <button className="btn btn-primary" onClick={start}><Play size={16} />Start now</button>
            <button className="btn" onClick={save}><Save size={16} />Save</button>
            <button className="btn" onClick={share}><Share2 size={16} />Share link</button>
          </div>
        </div>
      </>}

      <div className="row wizard-nav">
        <button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}><ChevronLeft size={16} />Back</button>
        <div className="flex1" />
        {step < 3 ? <button className="btn btn-primary" onClick={() => setStep(step + 1)}>Next <ChevronRight size={16} /></button> : <button className="btn" onClick={() => nav('my-exams')}>Done</button>}
      </div>
    </div>
  );
}

function TopicPicker({ value, tree, onChange }: { value: CSection['topics']; tree: ReturnType<typeof topicTree>; onChange: (v: CSection['topics']) => void }) {
  const [subj, setSubj] = useState(value[0]?.subject || 'quant'); const cur = value.find((f) => f.subject === subj);
  const toggleSubj = () => onChange(cur ? value.filter((f) => f.subject !== subj) : [...value, { subject: subj, topics: [] }]);
  const toggleTopic = (t: string) => { const base = cur || { subject: subj, topics: [] }; const ts = base.topics || []; const nt = ts.includes(t) ? ts.filter((x) => x !== t) : [...ts, t]; onChange([...value.filter((f) => f.subject !== subj), { subject: subj, topics: nt }]); };
  return (
    <div className="field">Topics from our bank
      <div className="row" style={{ gap: 8 }}><select className="input flex1" value={subj} onChange={(x) => setSubj(x.target.value)}>{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}{value.some((f) => f.subject === s.id) ? ' ✓' : ''}</option>)}</select><button className={'btn' + (cur ? ' btn-primary' : '')} onClick={toggleSubj}>{cur ? <><Check size={15} />Added</> : <><Plus size={15} />All topics</>}</button></div>
      <div className="chip-scroll row wrap mt8" style={{ gap: 6 }}>{(tree[subj] || []).map((t) => <button key={t.topic} className={'chip' + (cur?.topics?.includes(t.topic) ? ' on' : '')} onClick={() => toggleTopic(t.topic)}>{t.topic}</button>)}</div>
      {value.length > 0 && <div className="row wrap mt8" style={{ gap: 6 }}>{value.map((f) => <span key={f.subject} className="badge b-pri">{subjectName(f.subject)}{f.topics?.length ? ` · ${f.topics.length} topics` : ' · all'}<button className="x-btn" aria-label={'Remove ' + subjectName(f.subject)} onClick={() => onChange(value.filter((y) => y.subject !== f.subject))}><X size={12} /></button></span>)}</div>}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { FileText, Upload, Sparkles, CheckCircle2, XCircle, ShieldCheck, Download, Plus, Trash2, Wand2, ClipboardPaste, LayoutTemplate } from 'lucide-react';
import { fileToText, analyze } from '../resumeParse';
import { chat, extractJSON, providerLabel } from '../ai';
import { Ring, Note, Bar, Spinner } from '../ui/kit';
import { useApp } from '../ctx';

type Tab = 'analyze' | 'build';
export default function Resume() {
  const [tab, setTab] = useState<Tab>('analyze');
  return (
    <div className="stack">
      <div className="page-head" style={{ marginBottom: 0 }}><div><h1>Resume & ATS checker</h1><p>Check how your resume reads to applicant-tracking systems, match it to a job description, get AI rewrites, and build a clean one-page resume PDF.</p></div></div>
      <div className="tabs"><button className={tab === 'analyze' ? 'on' : ''} onClick={() => setTab('analyze')}><FileText size={15} />Analyze</button><button className={tab === 'build' ? 'on' : ''} onClick={() => setTab('build')}><LayoutTemplate size={15} />Builder</button></div>
      {tab === 'analyze' ? <Analyze /> : <Builder />}
    </div>
  );
}

interface AIRes { summary: string; strengths: string[]; gaps: string[]; rewrites: { before: string; after: string }[]; missing_keywords: string[]; score?: number }
function Analyze() {
  const [text, setText] = useState(() => sessionStorage.getItem('lp.resume') || ''); const [jd, setJd] = useState(() => sessionStorage.getItem('lp.jd') || ''); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [fname, setFname] = useState('');
  const [ai, setAi] = useState<AIRes | null>(null); const [aiBusy, setAiBusy] = useState(false); const [aiErr, setAiErr] = useState('');
  useEffect(() => { sessionStorage.setItem('lp.resume', text); sessionStorage.setItem('lp.jd', jd); }, [text, jd]);
  const res = useMemo(() => (text.trim().length > 50 ? analyze(text, jd) : null), [text, jd]);
  async function onFile(f: File) { setBusy(true); setErr(''); setFname(f.name); try { const t = await fileToText(f); if (t.length < 50) throw new Error('Could not read much text from this file. If it is a scanned image PDF, paste the text instead.'); setText(t); setAi(null); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } }
  async function aiAnalyze() {
    setAiBusy(true); setAiErr('');
    try { const r = await chat([{ role: 'system', content: 'You are an expert recruiter and resume coach for the Indian job market. Be specific and truthful: never invent experience. Output ONLY JSON.' }, { role: 'user', content: `Resume:\n"""${text.slice(0, 9000)}"""\n${jd.trim() ? `Job description:\n"""${jd.slice(0, 5000)}"""` : 'No JD provided; review generally.'}\nReturn {"score":0-100,"summary":"3 sentences","strengths":["..."],"gaps":["specific gaps vs the JD or general"],"rewrites":[{"before":"an exact weak bullet from the resume","after":"stronger version with action verb + impact; use placeholders like [X%] where a number is unknown"}],"missing_keywords":["..."]}. Give 4-6 rewrites.` }], { json: true, timeoutMs: 90000 });
      const j = extractJSON<AIRes>(r); setAi({ summary: String(j.summary || ''), strengths: (j.strengths || []).slice(0, 6), gaps: (j.gaps || []).slice(0, 6), rewrites: (j.rewrites || []).filter((x) => x?.after).slice(0, 6), missing_keywords: (j.missing_keywords || []).slice(0, 15), score: j.score }); }
    catch (e) { setAiErr((e as Error).message); } finally { setAiBusy(false); }
  }
  return (
    <div className="stack">
      <div className="grid g2">
        <div className="card"><div className="card-head"><h3><Upload size={18} />Your resume</h3>{fname && <span className="badge">{fname}</span>}</div>
          <label className="card hover" style={{ display: 'grid', placeItems: 'center', padding: 22, borderStyle: 'dashed', boxShadow: 'none', textAlign: 'center' }}><input type="file" accept=".pdf,.docx,.txt" hidden onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} /><Upload size={24} color="var(--primary)" /><div className="bold small mt8">Upload PDF, DOCX or TXT</div><div className="tiny muted">Read in your browser — nothing is uploaded</div></label>
          {busy && <Spinner label="Reading file…" />}{err && <Note kind="bad" style={{ marginTop: 10 }}>{err}</Note>}
          <textarea className="input mt12" rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="…or paste your resume text here" />
        </div>
        <div className="card"><div className="card-head"><h3><ClipboardPaste size={18} />Job description (optional)</h3></div><textarea className="input" rows={14} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the job description to see keyword match and missing skills." /></div>
      </div>
      {res && <>
        <div className="card"><div className="row wrap" style={{ gap: 28 }}><Ring value={res.score} label={res.score} sub="ATS score" /><div className="flex1" style={{ minWidth: 260 }}><h2>{res.score >= 80 ? 'Strong resume' : res.score >= 60 ? 'Good, with fixable gaps' : 'Needs improvement'}</h2><p className="muted small mt8">Rule-based check of structure, bullet quality, impact, length and {res.jdScore != null ? 'keyword match against your JD' : 'general best practice (add a JD for keyword match)'}. ATS tools differ; use this as a guide.</p>
          <div className="grid g4 mt16">{[['Words', res.words], ['Bullets', res.bullets], ['Action-verb bullets', `${res.verbBullets}/${res.bullets}`], ['Quantified bullets', `${res.quantified}/${res.bullets}`]].map(([l, v]) => <div key={l as string}><div className="tiny muted bold">{l}</div><div className="bold" style={{ fontSize: 20 }}>{v}</div></div>)}</div></div></div></div>
        <div className="grid g3">
          <div className="card"><div className="card-head"><h3>Sections</h3></div><div className="col" style={{ gap: 6 }}>{res.sections.map((s) => <div key={s.name} className="row small">{s.ok ? <CheckCircle2 size={16} color="var(--ok)" /> : <XCircle size={16} color="var(--bad)" />}{s.name}</div>)}</div></div>
          <div className="card"><div className="card-head"><h3>Keyword match</h3>{res.jdScore != null && <span className="badge b-pri">{res.jdScore}%</span>}</div>{res.jdScore == null ? <p className="small muted">Paste a job description to compare.</p> : <><Bar value={res.jdScore} /><div className="tiny bold muted mt12 mb8">MATCHED</div><div className="row wrap" style={{ gap: 4 }}>{res.matched.map((k) => <span key={k} className="badge b-ok">{k}</span>)}</div><div className="tiny bold muted mt12 mb8">MISSING</div><div className="row wrap" style={{ gap: 4 }}>{res.missing.map((k) => <span key={k} className="badge b-bad">{k}</span>)}</div></>}</div>
          <div className="card"><div className="card-head"><h3>Checklist</h3></div><ul className="ticks small">{[...res.issues, ...res.tips].slice(0, 9).map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
        <div className="card" style={{ background: 'var(--grad-soft), var(--surface)' }}>
          <div className="card-head"><h3><Sparkles size={18} color="#d946ef" />AI analysis & bullet rewrites</h3><span className="tiny muted">{providerLabel()}</span></div>
          <div className="note small"><ShieldCheck size={16} /><div>Privacy: your resume text is sent to the AI provider <b>only when you click “AI analyze”</b>. Remove your phone number or address first if you prefer.</div></div>
          <button className="btn btn-primary mt12" onClick={aiAnalyze} disabled={aiBusy}><Wand2 size={16} />{aiBusy ? 'Analyzing…' : 'AI analyze'}</button>
          {aiBusy && <Spinner label="Reading your resume (10–60 s)…" />}{aiErr && <Note kind="bad" style={{ marginTop: 10 }}>{aiErr} The rule-based report above is still valid.</Note>}
          {ai && <div className="mt16 fade"><p>{ai.summary}</p><div className="grid g2 mt12"><div><div className="small bold" style={{ color: 'var(--ok)' }}>Strengths</div><ul className="ticks small">{ai.strengths.map((s) => <li key={s}>{s}</li>)}</ul></div><div><div className="small bold" style={{ color: '#b45309' }}>Gaps</div><ul className="ticks small">{ai.gaps.map((s) => <li key={s}>{s}</li>)}</ul></div></div>
            {ai.rewrites.length > 0 && <><div className="bold small mt16 mb8">Suggested rewrites</div><div className="col" style={{ gap: 10 }}>{ai.rewrites.map((r, i) => <div key={i} className="method" style={{ marginTop: 0 }}><div className="small" style={{ color: 'var(--muted)', textDecoration: 'line-through' }}>{r.before}</div><div className="small bold mt8">{r.after}</div></div>)}</div><p className="tiny muted mt8">Replace any [placeholders] with your real numbers. Only claim what you actually did.</p></>}
            {ai.missing_keywords.length > 0 && <div className="row wrap mt12" style={{ gap: 4 }}><span className="tiny bold muted">AI-SUGGESTED KEYWORDS:</span>{ai.missing_keywords.map((k) => <span key={k} className="badge">{k}</span>)}</div>}
          </div>}
        </div>
      </>}
    </div>
  );
}

interface Exp { role: string; org: string; dates: string; bullets: string }
interface RD { name: string; title: string; email: string; phone: string; location: string; links: string; summary: string; skills: string; exp: Exp[]; projects: Exp[]; edu: Exp[]; certs: string; template: 'classic' | 'modern' | 'compact' }
const EMPTY: RD = { name: '', title: '', email: '', phone: '', location: '', links: '', summary: '', skills: '', exp: [{ role: '', org: '', dates: '', bullets: '' }], projects: [{ role: '', org: '', dates: '', bullets: '' }], edu: [{ role: '', org: '', dates: '', bullets: '' }], certs: '', template: 'modern' };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
function html(d: RD): string {
  const accent = d.template === 'classic' ? '#111' : d.template === 'compact' ? '#0f766e' : '#4f46e5';
  const sec = (t: string, body: string) => (body.trim() ? `<section><h2>${t}</h2>${body}</section>` : '');
  const items = (arr: Exp[]) => arr.filter((e) => e.role || e.org).map((e) => `<div class="it"><div class="h"><b>${esc(e.role)}</b>${e.org ? ` · ${esc(e.org)}` : ''}<span>${esc(e.dates)}</span></div>${e.bullets.trim() ? `<ul>${e.bullets.split('\n').filter((b) => b.trim()).map((b) => `<li>${esc(b.replace(/^[•\-*]\s*/, ''))}</li>`).join('')}</ul>` : ''}</div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(d.name || 'Resume')}</title><style>
  @page{size:A4;margin:14mm} *{box-sizing:border-box} body{font-family:${d.template === 'classic' ? 'Georgia, "Times New Roman", serif' : 'Inter, Arial, sans-serif'};color:#111;font-size:${d.template === 'compact' ? '10pt' : '10.5pt'};line-height:1.42;margin:0}
  header{border-bottom:2px solid ${accent};padding-bottom:8px;margin-bottom:10px} h1{margin:0;font-size:22pt;color:${accent};letter-spacing:-.01em} .t{font-size:11.5pt;margin-top:2px;color:#333} .c{font-size:9.5pt;color:#444;margin-top:4px}
  h2{font-size:10.5pt;text-transform:uppercase;letter-spacing:.08em;color:${accent};margin:12px 0 5px;border-bottom:1px solid #ddd;padding-bottom:2px} .it{margin-bottom:7px} .h{display:flex;gap:6px} .h span{margin-left:auto;color:#555;font-size:9.5pt;white-space:nowrap} ul{margin:3px 0 0;padding-left:16px} li{margin:1px 0} p{margin:0}
  </style></head><body><header><h1>${esc(d.name || 'Your Name')}</h1>${d.title ? `<div class="t">${esc(d.title)}</div>` : ''}<div class="c">${[d.email, d.phone, d.location, d.links].filter(Boolean).map(esc).join(' &nbsp;|&nbsp; ')}</div></header>
  ${sec('Summary', d.summary ? `<p>${esc(d.summary)}</p>` : '')}${sec('Skills', d.skills ? `<p>${esc(d.skills)}</p>` : '')}${sec('Experience', items(d.exp))}${sec('Projects', items(d.projects))}${sec('Education', items(d.edu))}${sec('Certifications & achievements', d.certs ? `<ul>${d.certs.split('\n').filter((x) => x.trim()).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '')}
  </body></html>`;
}
function Builder() {
  const { toast } = useApp(); const [d, setD] = useState<RD>(() => { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem('lp.resume.build') || '{}') }; } catch { return EMPTY; } });
  useEffect(() => { localStorage.setItem('lp.resume.build', JSON.stringify(d)); }, [d]);
  const up = (p: Partial<RD>) => setD({ ...d, ...p });
  const list = (k: 'exp' | 'projects' | 'edu', labels: [string, string, string, string]) => (
    <div className="col" style={{ gap: 10 }}>{d[k].map((e, i) => <div key={i} style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 12 }}><div className="grid g3" style={{ gap: 8 }}><input className="input" placeholder={labels[0]} value={e.role} onChange={(ev) => up({ [k]: d[k].map((x, j) => (j === i ? { ...x, role: ev.target.value } : x)) } as Partial<RD>)} /><input className="input" placeholder={labels[1]} value={e.org} onChange={(ev) => up({ [k]: d[k].map((x, j) => (j === i ? { ...x, org: ev.target.value } : x)) } as Partial<RD>)} /><input className="input" placeholder={labels[2]} value={e.dates} onChange={(ev) => up({ [k]: d[k].map((x, j) => (j === i ? { ...x, dates: ev.target.value } : x)) } as Partial<RD>)} /></div><textarea className="input mt8" rows={3} placeholder={labels[3]} value={e.bullets} onChange={(ev) => up({ [k]: d[k].map((x, j) => (j === i ? { ...x, bullets: ev.target.value } : x)) } as Partial<RD>)} style={{ minHeight: 70 }} />{d[k].length > 1 && <button className="btn btn-ghost btn-sm mt8" onClick={() => up({ [k]: d[k].filter((_, j) => j !== i) } as Partial<RD>)}><Trash2 size={13} />Remove</button>}</div>)}<button className="btn btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => up({ [k]: [...d[k], { role: '', org: '', dates: '', bullets: '' }] } as Partial<RD>)}><Plus size={14} />Add</button></div>);
  const exportPdf = () => { const w = window.open('', '_blank'); if (!w) { toast('Allow pop-ups to export the PDF'); return; } w.document.write(html(d)); w.document.close(); setTimeout(() => { w.focus(); w.print(); }, 400); };
  return (
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <div className="stack">
        <div className="card"><div className="card-head"><h3>Template</h3></div><div className="seg">{(['modern', 'classic', 'compact'] as const).map((t) => <button key={t} className={d.template === t ? 'on' : ''} onClick={() => up({ template: t })}>{t[0].toUpperCase() + t.slice(1)}</button>)}</div><p className="tiny muted mt8">All templates are single-column and ATS-friendly.</p></div>
        <div className="card"><div className="card-head"><h3>Basics</h3></div><div className="grid g2" style={{ gap: 8 }}>{(['name', 'title', 'email', 'phone', 'location', 'links'] as const).map((k) => <input key={k} className="input" placeholder={{ name: 'Full name', title: 'Headline e.g. Full-Stack Developer', email: 'Email', phone: 'Phone', location: 'City', links: 'LinkedIn / GitHub' }[k]} value={d[k]} onChange={(e) => up({ [k]: e.target.value })} />)}</div><textarea className="input mt8" rows={3} placeholder="Summary: 2–3 lines on who you are, years of experience, key strengths" value={d.summary} onChange={(e) => up({ summary: e.target.value })} style={{ minHeight: 70 }} /><input className="input mt8" placeholder="Skills, comma separated" value={d.skills} onChange={(e) => up({ skills: e.target.value })} /></div>
        <div className="card"><div className="card-head"><h3>Experience</h3></div>{list('exp', ['Role', 'Company', 'Dates', 'One achievement per line — start with a verb, add numbers'])}</div>
        <div className="card"><div className="card-head"><h3>Projects</h3></div>{list('projects', ['Project', 'Tech / link', 'Dates', 'What you built and the result'])}</div>
        <div className="card"><div className="card-head"><h3>Education</h3></div>{list('edu', ['Degree', 'Institution', 'Years', 'CGPA / highlights (optional)'])}</div>
        <div className="card"><div className="card-head"><h3>Certifications & achievements</h3></div><textarea className="input" rows={3} placeholder="One per line" value={d.certs} onChange={(e) => up({ certs: e.target.value })} style={{ minHeight: 70 }} /></div>
      </div>
      <div className="card" style={{ position: 'sticky', top: 80 }}><div className="card-head"><h3>Preview</h3><div className="row"><button className="btn btn-ghost btn-sm" onClick={() => { if (confirm('Clear the builder?')) setD(EMPTY); }}>Clear</button><button className="btn btn-primary btn-sm" onClick={exportPdf}><Download size={14} />Export PDF</button></div></div><iframe title="Resume preview" srcDoc={html(d)} style={{ width: '100%', height: '72vh', border: '1px solid var(--border)', borderRadius: 12, background: '#fff' }} /><p className="tiny muted mt8">Export opens your browser's print dialog — choose “Save as PDF”. Your data is saved on this device only.</p></div>
    </div>
  );
}

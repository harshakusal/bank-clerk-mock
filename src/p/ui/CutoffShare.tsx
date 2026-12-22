import { useState } from 'react';
import { ShieldCheck, AlertTriangle, TrendingDown, Share2, Copy, Check, Send } from 'lucide-react';
import type { Summary } from '../store';
import { cutoffFor, prepnovaUrl } from '../cutoff';

const ZONE_STYLE = {
  safe: { color: '#047857', bg: 'linear-gradient(135deg, #ecfdf5, #d1fae5)', border: '#6ee7b7', bar: '#10b981' },
  borderline: { color: '#b45309', bg: 'linear-gradient(135deg, #fffbeb, #fef3c7)', border: '#fcd34d', bar: '#f59e0b' },
  needs: { color: '#b91c1c', bg: 'linear-gradient(135deg, #fef2f2, #fee2e2)', border: '#fca5a5', bar: '#ef4444' },
} as const;

const fmtN = (n: number) => String(Math.round(n * 100) / 100);

export function scoreShareText(s: Summary): { text: string; status: string } {
  const c = cutoffFor(s);
  const status = c ? c.zoneLabel : '';
  const text = [
    '🎯 My PrepNova mock test score',
    '📝 ' + s.title,
    '✅ Score: ' + fmtN(s.score) + ' / ' + fmtN(s.max),
    '📊 Accuracy: ' + s.accuracy + '%',
    ...(c ? ['🏁 Estimated cutoff status: ' + c.zoneLabel] : []),
    '',
    'Try free mock tests on PrepNova 👇',
  ].join('\n');
  return { text, status };
}

export function CutoffCard({ s }: { s: Summary }) {
  const c = cutoffFor(s);
  if (!c) return null;
  const st = ZONE_STYLE[c.zone];
  const Icon = c.zone === 'safe' ? ShieldCheck : c.zone === 'borderline' ? AlertTriangle : TrendingDown;
  const pos = Math.min(100, Math.max(0, c.pct));
  const bm = c.bench.border * 100, sm = c.bench.safe * 100;
  return (
    <div className="card cutoff-card no-print" data-cutoff-zone={c.zone} style={{ borderColor: st.border, background: st.bg }}>
      <div className="row between wrap" style={{ gap: 12 }}>
        <div className="row" style={{ gap: 12, minWidth: 0 }}>
          <div className="cutoff-ic" style={{ background: st.bar }}><Icon size={22} color="#fff" /></div>
          <div style={{ minWidth: 0 }}>
            <div className="tiny" style={{ fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: st.color }}>Estimated Cutoff Status · {c.bench.label}</div>
            <div className="cutoff-zone" style={{ color: st.color }}>{c.zoneLabel}</div>
          </div>
        </div>
        <div className="cutoff-score"><span className="mono">{fmtN(s.score)}</span> <span className="muted">/ {fmtN(s.max)}</span><div className="tiny muted">{Math.round(c.pct)}% of marks</div></div>
      </div>
      <div className="cutoff-bar" aria-hidden="true">
        <div className="cutoff-fill" style={{ width: pos + '%', background: st.bar }} />
        <i className="cutoff-mark" style={{ left: bm + '%' }} title={'Cutoff line ' + c.borderMark}><span>{c.borderMark}</span></i>
        <i className="cutoff-mark safe" style={{ left: sm + '%' }} title={'Safe benchmark ' + c.safeMark}><span>{c.safeMark}</span></i>
      </div>
      <div className="row between wrap tiny muted cutoff-legend"><span>0</span><span>Cutoff line: <b>{c.borderMark}</b> · Safe from: <b>{c.safeMark}</b></span><span>{fmtN(s.max)}</span></div>
      <p className="small mt8 mb0" style={{ color: st.color, fontWeight: 600 }}>{c.detail}.</p>
      <p className="tiny muted mt8 mb0">Estimated benchmark for practice only — <b>not an official cutoff</b>. {c.bench.note} Real cutoffs change every year and by category/state.</p>
    </div>
  );
}

export function ShareScore({ s }: { s: Summary }) {
  const [copied, setCopied] = useState(false);
  const { text } = scoreShareText(s);
  const url = prepnovaUrl();
  const full = text + '\n' + url;
  const wa = 'https://wa.me/?text=' + encodeURIComponent(full);
  const tg = 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text);
  const copy = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(full); ok = true; } catch {
      try { const ta = document.createElement('textarea'); ta.value = full; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch { ok = false; }
    }
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 2200); }
  };
  return (
    <div className="card share-score no-print" data-share-score>
      <div className="row wrap" style={{ gap: 10, alignItems: 'center' }}>
        <div className="row" style={{ gap: 8, fontWeight: 700 }}><Share2 size={18} color="var(--primary)" />Share Your Score</div>
        <div className="flex1" />
        <a className="btn share-wa" href={wa} target="_blank" rel="noopener noreferrer" data-share="whatsapp"><Send size={15} />WhatsApp</a>
        <a className="btn share-tg" href={tg} target="_blank" rel="noopener noreferrer" data-share="telegram"><Send size={15} />Telegram</a>
        <button type="button" className="btn" onClick={copy} data-share="copy" aria-live="polite">{copied ? <><Check size={15} />Copied!</> : <><Copy size={15} />Copy Score</>}</button>
      </div>
    </div>
  );
}

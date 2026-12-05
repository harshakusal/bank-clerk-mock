import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import {
  Calculator, BarChart3, Brain, Puzzle, BookOpen, Globe2, Landmark, Monitor, Sigma, Atom, FlaskConical, Dna, Code2, Cog, GraduationCap, Scale, ShieldCheck, BadgeCheck, TrainFront, Medal, Building2, Shield, Cpu, Stethoscope, Briefcase, School, Laptop, BookMarked, Library, HardHat, Wrench, Zap, Radio, Gauge, Beaker, Pill, Sprout, Receipt, Circle, type LucideIcon, X, Info,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = { Calculator, BarChart3, Brain, Puzzle, BookOpen, Globe2, Landmark, Monitor, Sigma, Atom, FlaskConical, Dna, Code2, Cog, GraduationCap, Scale, ShieldCheck, BadgeCheck, TrainFront, Medal, Building2, Shield, Cpu, Stethoscope, Briefcase, School, Laptop, BookMarked, Library, HardHat, Wrench, Zap, Radio, Gauge, Beaker, Pill, Sprout, Receipt };
export function Icon({ name, size = 20, ...rest }: { name: string; size?: number; color?: string; strokeWidth?: number }) { const C = ICONS[name] ?? Circle; return <C size={size} {...rest} />; }
export function Tile({ icon, color, size = 42 }: { icon: string; color: string; size?: number }) {
  return <div className="icon-tile" style={{ width: size, height: size, background: `color-mix(in srgb, ${color} 14%, transparent)`, color }}><Icon name={icon} size={Math.round(size * 0.48)} /></div>;
}
export function Bar({ value, color, h = 8 }: { value: number; color?: string; h?: number }) { return <div className="bar" style={{ height: h }}><i style={{ width: `${Math.max(0, Math.min(100, value))}%`, ...(color ? { background: color } : {}) }} /></div>; }
export function Ring({ value, size = 150, stroke = 13, label, sub, color }: { value: number; size?: number; stroke?: number; label: ReactNode; sub?: ReactNode; color?: string }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r; const [v, setV] = useState(0);
  useEffect(() => { const t = setTimeout(() => setV(value), 60); return () => clearTimeout(t); }, [value]);
  const id = useRef('g' + Math.random().toString(36).slice(2)).current;
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5b5cf0" /><stop offset=".55" stopColor="#8b5cf6" /><stop offset="1" stopColor="#d946ef" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color || `url(#${id})`} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(100, v)) / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <div className="c"><div><b>{label}</b>{sub && <span className="muted small">{sub}</span>}</div></div>
    </div>
  );
}
export function Modal({ open, onClose, title, children, width }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; width?: number }) {
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [open, onClose]);
  if (!open) return null;
  return <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className="modal" style={width ? { maxWidth: width } : undefined} role="dialog" aria-modal="true">{title && <div className="row between mb8"><h3>{title}</h3><button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close"><X size={18} /></button></div>}{children}</div></div>;
}
export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) { return <div className="empty"><div className="icon-tile">{icon}</div><h4 style={{ color: 'var(--text)' }}>{title}</h4>{text && <p className="small mt8">{text}</p>}{action && <div className="mt16">{action}</div>}</div>; }
export function Note({ children, kind = 'info', style }: { children: ReactNode; kind?: 'info' | 'warn' | 'ok' | 'bad'; style?: CSSProperties }) { return <div className={`note ${kind === 'info' ? '' : kind}`} style={style}><Info size={16} /><div>{children}</div></div>; }
export function Mastery({ level }: { level: number }) { return <span className="mastery" title={`Mastery ${level}/5`}>{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= level ? 'on' : ''} />)}</span>; }
export function Spinner({ label }: { label?: string }) { return <div className="row" style={{ justifyContent: 'center', padding: 30 }}><div className="spinner" />{label && <span className="muted">{label}</span>}</div>; }
export const accColor = (a: number) => (a >= 75 ? 'var(--ok)' : a >= 50 ? 'var(--warn)' : 'var(--bad)');
export const accBadge = (a: number) => (a >= 75 ? 'b-ok' : a >= 50 ? 'b-warn' : 'b-bad');
export function DTable({ t }: { t: { title: string; columns: string[]; rows: string[][] } }) {
  return <div style={{ overflowX: 'auto' }}><div className="small bold mt8">{t.title}</div><table className="dtable"><thead><tr>{t.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead><tbody>{t.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>;
}

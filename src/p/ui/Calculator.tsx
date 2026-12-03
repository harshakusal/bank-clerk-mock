import { useState } from 'react';
import { X } from 'lucide-react';

/** Safe expression evaluator (no eval): numbers, + − × ÷ ^ %, parentheses, sqrt sin cos tan log ln, π, e. Angles in degrees. */
export function evaluate(src: string): number {
  const s = src.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi').replace(/\s+/g, '');
  let i = 0;
  const peek = () => s[i]; const eat = (c: string) => { if (s[i] === c) { i++; return true; } return false; };
  const FN: Record<string, (x: number) => number> = { sqrt: Math.sqrt, sin: (x) => Math.sin((x * Math.PI) / 180), cos: (x) => Math.cos((x * Math.PI) / 180), tan: (x) => Math.tan((x * Math.PI) / 180), log: Math.log10, ln: Math.log, abs: Math.abs };
  function primary(): number {
    if (eat('(')) { const v = expr(); if (!eat(')')) throw new Error('bracket'); return v; }
    if (eat('-')) return -primary(); if (eat('+')) return primary();
    const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i)); if (m) { i += m[0].length; return parseFloat(m[0]); }
    const w = /^[a-z]+/.exec(s.slice(i)); if (w) { i += w[0].length; if (w[0] === 'pi') return Math.PI; if (w[0] === 'e') return Math.E; const f = FN[w[0]]; if (!f) throw new Error('fn'); return f(primary()); }
    throw new Error('syntax');
  }
  function postfix(): number { let v = primary(); while (peek() === '%' || peek() === '!') { if (eat('%')) v = v / 100; else { eat('!'); if (v < 0 || v > 170 || !Number.isInteger(v)) throw new Error('fact'); let f = 1; for (let k = 2; k <= v; k++) f *= k; v = f; } } return v; }
  function power(): number { const b = postfix(); if (eat('^')) return Math.pow(b, power()); return b; }
  function term(): number { let v = power(); for (;;) { if (eat('*')) v *= power(); else if (eat('/')) v /= power(); else return v; } }
  function expr(): number { let v = term(); for (;;) { if (eat('+')) v += term(); else if (eat('-')) v -= term(); else return v; } }
  const v = expr(); if (i !== s.length) throw new Error('syntax'); return v;
}

const KEYS = ['sin(', 'cos(', 'tan(', 'log(', 'ln(', 'sqrt(', '(', ')', '^', '%', '7', '8', '9', '÷', 'C', '4', '5', '6', '×', '⌫', '1', '2', '3', '−', 'π', '0', '.', '=', '+', '!'];
export default function Calculator({ onClose }: { onClose: () => void }) {
  const [x, setX] = useState(''); const [res, setRes] = useState('0');
  const press = (k: string) => {
    if (k === 'C') { setX(''); setRes('0'); return; } if (k === '⌫') { setX((v) => v.slice(0, -1)); return; }
    if (k === '=') { try { const v = evaluate(x); setRes(Number.isFinite(v) ? String(Math.round(v * 1e10) / 1e10) : 'Error'); } catch { setRes('Error'); } return; }
    setX((v) => v + k);
  };
  return (
    <div className="calc" role="dialog" aria-label="Calculator">
      <div className="row between"><b className="small">Calculator</b><button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close calculator"><X size={16} /></button></div>
      <input className="input mono" value={x} onChange={(e) => setX(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') press('='); }} aria-label="Expression" />
      <div className="calc-res mono">{res}</div>
      <div className="calc-keys">{KEYS.map((k) => <button key={k} className={'btn btn-sm' + (k === '=' ? ' btn-primary' : '')} onClick={() => press(k)}>{k.replace('(', '')}</button>)}</div>
      <div className="tiny muted">Angles in degrees.</div>
    </div>
  );
}

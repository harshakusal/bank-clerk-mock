import type { ReactNode } from 'react';
/** Tiny safe formatter for user-written text: **bold**, *italic*, "- " bullets, "1. " lists, blank-line paragraphs. Never uses innerHTML. */
function inline(t: string): ReactNode[] {
  const out: ReactNode[] = []; const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g; let last = 0; let m: RegExpExecArray | null; let k = 0;
  while ((m = re.exec(t))) { if (m.index > last) out.push(t.slice(last, m.index)); const v = m[0]; out.push(v.startsWith('**') ? <b key={k++}>{v.slice(2, -2)}</b> : <i key={k++}>{v.slice(1, -1)}</i>); last = m.index + v.length; }
  if (last < t.length) out.push(t.slice(last)); return out;
}
export default function Md({ text }: { text: string }) {
  const blocks: ReactNode[] = []; let list: { ordered: boolean; items: string[] } | null = null; let k = 0;
  const flush = () => { if (list) { const items = list.items.map((x, i) => <li key={i}>{inline(x)}</li>); blocks.push(list.ordered ? <ol key={k++}>{items}</ol> : <ul key={k++}>{items}</ul>); list = null; } };
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.trim(); const b = /^[-•*]\s+(.*)$/.exec(line); const o = /^\d+[.)]\s+(.*)$/.exec(line);
    if (b || o) { const ordered = !!o; if (!list || list.ordered !== ordered) { flush(); list = { ordered, items: [] }; } list.items.push((b || o)![1]); continue; }
    flush(); if (line) blocks.push(<p key={k++}>{inline(line)}</p>);
  }
  flush(); return <div className="md">{blocks}</div>;
}

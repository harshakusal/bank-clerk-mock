import { useState } from 'react';
import { Phone, MessageCircle, Mail, UserRound, Code, ExternalLink, X, MapPin, GraduationCap, Briefcase } from 'lucide-react';

export const CREATOR = {
  name: 'Ramisetty Harsha Vardhan',
  parent: 'S/o Prasad',
  role: 'Full-stack & AI Engineer',
  place: 'Hyderabad, India',
  oneLine: 'Full-stack & AI engineer from Hyderabad.',
  email: 'harshakusalmayuri@gmail.com',
  phone: '+91 8019147696',
  tel: '+918019147696',
  whatsapp: 'https://wa.me/918019147696',
  linkedin: 'https://www.linkedin.com/in/vardhan-ramisetty-7018a5422/',
  github: 'https://github.com/harshakusal',
};
const PHOTO = './creator.jpg';
const PHOTO_SM = './creator-sm.jpg';

export function CreatorAvatar({ size = 48 }: { size?: number }) {
  const [stage, setStage] = useState(0); // 0 preferred, 1 other size, 2 initials
  const failed = stage >= 2;
  const srcs = size <= 64 ? [PHOTO_SM, PHOTO] : [PHOTO, PHOTO_SM];
  const st = { width: size, height: size, borderRadius: '50%', flex: 'none' as const };
  if (failed) return <div className="creator-ini" style={{ ...st, fontSize: Math.round(size * 0.36) }} aria-label={CREATOR.name}>RH</div>;
  return <img src={srcs[stage]} alt={CREATOR.name} width={size} height={size} style={{ ...st, objectFit: 'cover', border: '1px solid var(--border)' }} onError={() => setStage((x) => x + 1)} />;
}

const KEY = 'lp.welcome.closed';
export function WelcomeCard({ name }: { name: string }) {
  const [shown, setShown] = useState(() => !sessionStorage.getItem(KEY));
  if (!shown) return null;
  const close = () => { sessionStorage.setItem(KEY, '1'); setShown(false); };
  return (
    <div className="welcome-card" role="status">
      <CreatorAvatar size={44} />
      <div className="flex1" style={{ minWidth: 0 }}>
        <div className="bold">Welcome, {name}!</div>
        <div className="small muted">Operated by Harsha Vardhan Ramisetty &amp; Team<span className="hide-sm"> · {CREATOR.oneLine}</span> <a href="./about.html" onClick={close}>Meet the team</a></div>
      </div>
      <button className="btn btn-ghost btn-icon" aria-label="Close welcome" onClick={close}><X size={18} /></button>
    </div>
  );
}

export default function CreatorPage() {
  return (
    <div className="creator-page">
      <div className="page-head"><div><h1>About & contact</h1><p>Operated by Harsha Vardhan Ramisetty &amp; Team.</p></div></div>
      <div className="card creator-hero">
        <CreatorAvatar size={96} />
        <div style={{ minWidth: 0 }}>
          <h2 style={{ margin: 0 }}>{CREATOR.name}</h2>
          <div className="muted small">{CREATOR.parent}</div>
          <div className="row wrap mt8" style={{ gap: 8 }}><span className="badge b-pri"><Briefcase size={12} />{CREATOR.role}</span><span className="badge"><MapPin size={12} />{CREATOR.place}</span><span className="badge"><GraduationCap size={12} />B.Tech, IIIT (2022)</span></div>
        </div>
      </div>
      <div className="grid g2 mt16">
        <div className="card">
          <div className="card-head"><h3>About</h3></div>
          <p className="m0">Full-stack and AI engineer with about 4 years of experience in Node.js, TypeScript, React, Vue, Next.js, NestJS, AWS (Lambda, API Gateway, S3) and LangChain / LangGraph / RAG.</p>
          <div className="creator-lbl mt16">Built</div>
          <ul className="creator-list">
            <li><b>Mockwin.ai</b> — AI interview platform</li>
            <li><a href="https://harshakusal.github.io/righthire-site/" target="_blank" rel="noopener">RightHire <ExternalLink size={12} /></a> — evidence-based hiring</li>
            <li><b>This platform</b> — free mocks, practice and AI help</li>
          </ul>
        </div>
        <div className="card">
          <div className="card-head"><h3>Contact us</h3></div>
          <div className="creator-links">
            <a className="btn btn-outline" href={'mailto:' + CREATOR.email}><Mail size={17} />{CREATOR.email}</a>
            <a className="btn btn-outline" href={'tel:' + CREATOR.tel}><Phone size={17} />{CREATOR.phone}</a>
            <a className="btn btn-outline" href={CREATOR.whatsapp} target="_blank" rel="noopener"><MessageCircle size={17} />WhatsApp</a>
            <a className="btn btn-outline" href={CREATOR.linkedin} target="_blank" rel="noopener"><UserRound size={17} />LinkedIn</a>
            <a className="btn btn-outline" href={CREATOR.github} target="_blank" rel="noopener"><Code size={17} />GitHub</a>
          </div>
          <p className="small mt16 m0"><a href="./about.html" style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 999, fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg, #6366f1, #a855f7 55%, #db2777)', textDecoration: 'none' }}>Operated by Harsha Vardhan Ramisetty &amp; Team →</a></p>
          <p className="small muted mt16 m0">Feedback, bugs or ideas — email anytime.</p>
          <p className="tiny muted mt8 m0">Privacy: PrepNova collects anonymous usage stats (no personal data). If you create an account, your name, email and test results are stored so the PrepNova admin can see progress; they are never shown publicly.</p>
        </div>
      </div>
    </div>
  );
}

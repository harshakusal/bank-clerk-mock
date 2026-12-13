import { EXAMS, CATEGORIES, totalQs } from './exams';
import { themeBadge } from './uiTheme';

const BASE_TITLE = 'PrepNova — Free Mock Tests on the Real Exam Interface | IBPS, SSC, Police, UPSC, NEET, GATE';
const BASE_DESC = 'Practise 189+ Indian exams on the exact screen you will write: TCS iON CBT, NTA CBT, OMR sheet and GATE calculator. IBPS, SBI, SSC, Police Constable, RRB, UPSC, JEE, NEET. Free, with AI tutor.';
function meta(sel: string, attr: string, val: string) { const el = document.head.querySelector<HTMLMetaElement>(sel); if (el) el.setAttribute(attr, val); }
export function setSeo(title: string, desc: string, hash = '') {
  document.title = title;
  meta('meta[name="description"]', 'content', desc); meta('meta[property="og:title"]', 'content', title); meta('meta[property="og:description"]', 'content', desc);
  meta('meta[name="twitter:title"]', 'content', title); meta('meta[name="twitter:description"]', 'content', desc);
  const base = 'https://harshakusal.github.io/bank-clerk-mock/'; const url = base + hash;
  document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', url); meta('meta[property="og:url"]', 'content', url);
}
/** Title + description for the current hash route (exam pages and catalog categories get their own). */
export function seoForHash(hash = location.hash) {
  const h = hash.replace(/^#\/?/, ''); const [p, qs] = h.split('?'); const parts = p.split('/').filter(Boolean).map(decodeURIComponent); const q = new URLSearchParams(qs || '');
  if (parts[0] === 'exam' && parts[1]) {
    const e = EXAMS.find((x) => x.id === parts[1]);
    if (e) { setSeo(e.name + ' — Free Mock Test (' + totalQs(e) + ' Qs, ' + e.minutes + ' min) | PrepNova', 'Free ' + e.name + ' mock test on the real ' + themeBadge(e) + ' interface: ' + totalQs(e) + ' questions, ' + e.minutes + ' minutes, sections ' + e.sections.map((s) => s.name).join(', ').slice(0, 120) + '. Detailed report and AI explanations.', '#/exam/' + e.id); return; }
  }
  if (parts[0] === 'exams') {
    const cat = q.get('cat'); const c = CATEGORIES.find((x) => x.id === cat);
    if (c) { const n = EXAMS.filter((e) => e.cat === c.id).length; setSeo(c.id + ' Mock Tests — ' + n + ' Free Exam Papers | PrepNova', 'Free ' + c.id + ' mock tests: ' + n + ' exam papers with real patterns, timers, negative marking and the actual exam interface (TCS iON, NTA CBT, OMR, GATE calculator).', '#/exams?cat=' + encodeURIComponent(c.id)); return; }
    setSeo('Exam Catalog — ' + EXAMS.length + ' Free Mock Test Papers | PrepNova', 'Browse ' + EXAMS.length + ' exam papers across ' + CATEGORIES.length + ' categories — Banking, SSC, Railways, Police, UPSC, State PSC, JEE, NEET, GATE. Each opens in its real exam interface.', '#/exams'); return;
  }
  if (parts[0] === 'pyq') { setSeo('Previous Year Papers (PYQ) & Year-on-Year Comparison — Free Official Papers, Cut-offs & Trends | PrepNova', 'Free official previous year paper sources plus year-on-year cut-off, topic weightage and difficulty comparisons for IBPS, SBI, SSC CGL, RRB NTPC, UP Police, UPSC, NEET, JEE Main and GATE CS.', '#/pyq'); return; }
  if (parts[0] === 'skills' && parts[1] === 'current-affairs') { setSeo('Current Affairs for Banking, SSC, UPSC, Railways & Police Exams | PrepNova', 'Verified exam-grade current affairs with key facts, likely exam angles, category and exam filters, bookmarks and daily quizzes.', '#/skills/current-affairs'); return; }
  const names: Record<string, string> = { build: 'Custom Test Builder', create: 'Create Your Own Exam', analytics: 'Analytics', learn: 'Learn by Topic', tutor: 'AI English Tutor', doubt: 'Photo Doubt Solver', flashcards: 'Flashcards', journeys: 'Exam Journeys', challenges: 'Challenges' };
  if (parts[0] && names[parts[0]]) { setSeo(names[parts[0]] + ' | PrepNova', names[parts[0]] + ' on PrepNova — free mock tests, AI tutor and analytics for Indian exams.', '#/' + parts[0]); return; }
  setSeo(BASE_TITLE, BASE_DESC, '');
}
export function initSeo() { seoForHash(); addEventListener('hashchange', () => seoForHash()); }

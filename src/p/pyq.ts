import type { Exam, Section } from './exams';

/** Official sources only (checked 4 Dec 2026). We link to them; we do not copy papers or keys. */
export interface PyqLink { label: string; url: string }
const UPSC = [{ label: 'UPSC — Previous year question papers', url: 'https://upsc.gov.in/exam-documents/question-papers' }, { label: 'UPSC — Answer keys', url: 'https://upsc.gov.in/exam-documents/answer-keys' }];
const NTA = { label: 'NTA — Downloads & notices', url: 'https://nta.ac.in/Downloads' };
const SSC = [{ label: 'SSC — Official site (answer keys under Candidate corner / Notice board)', url: 'https://ssc.gov.in/' }];
const CBSE = [{ label: 'CBSE — Previous years’ question papers', url: 'https://cbse.gov.in/cbsenew/question-paper.html' }];
const GATE = [{ label: 'GATE — Question papers & keys 2021–2025 (IIT Guwahati)', url: 'https://gate2026.iitg.ac.in/download.html' }, { label: 'GATE 2026 — Master question papers & answer keys', url: 'https://gate2026.iitg.ac.in/QPs-answer-keys.html' }];

export function pyqLinks(e: Exam): PyqLink[] {
  const id = e.id;
  if (e.body === 'UPSC') return UPSC;
  if (id === 'jee-main') return [{ label: 'JEE Main — Official site (answer keys, notices)', url: 'https://jeemain.nta.nic.in/' }, NTA];
  if (id === 'neet-ug') return [{ label: 'NEET UG — Official site (answer keys, notices)', url: 'https://neet.nta.nic.in/' }, NTA];
  if (id.startsWith('cuet-')) return [{ label: 'CUET UG — Official site (answer keys, notices)', url: 'https://cuet.nta.nic.in/' }, NTA];
  if (e.body === 'SSC') return SSC;
  if (id.startsWith('gate-')) return GATE;
  if (id === 'clat-ug') return [{ label: 'CLAT 2026 — Question booklets & provisional keys (PDF)', url: 'https://clat2026.consortiumofnlus.ac.in/clat-2026/notifications/Provisional-answer-keys-and-Objection-notification.pdf' }, { label: 'Consortium of NLUs — Official site', url: 'https://consortiumofnlus.ac.in/' }];
  if (id.startsWith('ctet-')) return [{ label: 'CTET — Official site (answer keys, notices)', url: 'https://ctet.nic.in/' }];
  if (id.startsWith('c10-')) return [...CBSE, { label: 'CBSE — Class X sample papers & marking schemes 2025–26', url: 'https://cbseacademic.nic.in/SQP_CLASSX_2025-26.html' }, { label: 'Telangana Board of Secondary Education', url: 'https://bse.telangana.gov.in/' }];
  if (id.startsWith('c12-') || id.startsWith('inter')) return [...CBSE, { label: 'CBSE — Class XII sample papers & marking schemes 2025–26', url: 'https://cbseacademic.nic.in/SQP_CLASSXII_2025-26.html' }];
  if (id.startsWith('tspsc-')) return [{ label: 'TGPSC — Official site (question papers & keys under Notifications)', url: 'https://websitenew.tgpsc.gov.in/' }];
  if (id.startsWith('ap-police-constable')) return [{ label: 'SLPRB Andhra Pradesh — Official site (notifications, results & keys)', url: 'https://slprb.ap.gov.in/' }, { label: 'SLPRB AP — SCT Police Constable notification 2026 (pattern & syllabus, PDF)', url: 'https://slprb.ap.gov.in/2026_PDFS/SLPRB_AP_PC_Notification_2026.pdf' }];
  if (id.startsWith('appsc-')) return [{ label: 'APPSC — Official site', url: 'https://psc.ap.gov.in/' }];
  return [];
}
/** Why there is no link (so we never imply one exists). */
export function noLinkNote(e: Exam): string {
  if (['IBPS', 'SBI', 'RBI', 'LIC', 'NIACL', 'NABARD'].includes(e.body)) return `${e.body} does not publish past question papers officially. Practise with the pattern mocks below.`;
  if (e.body === 'Practice' || e.body === 'Boards') return 'This is a practice paper, not a single official exam.';
  return 'We could not find an official page that publishes past papers for this exam.';
}

/** "Based on the <year> pattern" mocks: same sections, counts, timing and marking as that year's paper, filled with our own questions. */
export interface PyqPattern { year: string; minutes: number; sectional?: boolean; sections: { name: string; count: number; pos: number; neg: number; time?: number; like?: string }[]; note?: string }
const S = (name: string, count: number, pos: number, neg: number, time?: number, like?: string) => ({ name, count, pos, neg, time, like });
const BANK_PRE = (eng: string) => [S('English Language', 30, 1, 0.25, 20), S(eng, 35, 1, 0.25, 20), S('Reasoning Ability', 35, 1, 0.25, 20)];
const SSC_T1 = [S('General Intelligence & Reasoning', 25, 2, 0.5), S('General Awareness', 25, 2, 0.5), S('Quantitative Aptitude', 25, 2, 0.5), S('English Comprehension', 25, 2, 0.5)];
export const PYQ_PATTERNS: Record<string, PyqPattern[]> = {
  'ssc-cgl-t1': [{ year: '2025', minutes: 60, sections: SSC_T1 }, { year: '2024', minutes: 60, sections: SSC_T1 }],
  'ssc-chsl-t1': [{ year: '2025', minutes: 60, sections: SSC_T1.map((x) => ({ ...x, name: x.name.replace('General Intelligence & Reasoning', 'General Intelligence').replace('English Comprehension', 'English Language') })) }],
  'ibps-po-pre': [{ year: '2024', minutes: 60, sectional: true, sections: [S('English Language', 30, 1, 0.25, 20), S('Quantitative Aptitude', 35, 1, 0.25, 20), S('Reasoning Ability', 35, 1, 0.25, 20)] }],
  'ibps-clerk-pre': [{ year: '2024', minutes: 60, sectional: true, sections: BANK_PRE('Numerical Ability') }],
  'sbi-clerk-pre': [{ year: '2024–25', minutes: 60, sectional: true, sections: BANK_PRE('Numerical Ability') }],
  'upsc-cse-gs1': [{ year: '2025', minutes: 120, sections: [S('General Studies', 100, 2, 0.66)] }, { year: '2024', minutes: 120, sections: [S('General Studies', 100, 2, 0.66)] }],
  'upsc-csat': [{ year: '2025', minutes: 120, sections: [S('Comprehension', 25, 2.5, 0.83), S('Logical Reasoning & Analytical Ability', 30, 2.5, 0.83), S('Basic Numeracy & Data Interpretation', 25, 2.5, 0.83)], note: 'The real CSAT paper is not split into sections; questions are grouped here by type.' }],
  'jee-main': [{ year: '2025', minutes: 180, sections: [S('Physics', 25, 4, 1), S('Chemistry', 25, 4, 1), S('Mathematics', 25, 4, 1)], note: 'Each subject had 20 MCQs + 5 numerical-value questions (all compulsory); numerical questions are shown as MCQs here.' }],
  'neet-ug': [{ year: '2025', minutes: 180, sections: [S('Physics', 45, 4, 1), S('Chemistry', 45, 4, 1), S('Biology (Botany + Zoology)', 90, 4, 1)] }],
  'clat-ug': [{ year: '2026', minutes: 120, sections: [S('English Language', 24, 1, 0.25), S('Current Affairs & GK', 28, 1, 0.25), S('Legal Reasoning', 30, 1, 0.25), S('Logical Reasoning', 26, 1, 0.25), S('Quantitative Techniques', 12, 1, 0.25)] }, { year: '2024', minutes: 120, sections: [S('English Language', 24, 1, 0.25), S('Current Affairs & GK', 28, 1, 0.25), S('Legal Reasoning', 32, 1, 0.25), S('Logical Reasoning', 24, 1, 0.25), S('Quantitative Techniques', 12, 1, 0.25)] }],
  'cat': [{ year: '2025', minutes: 120, sectional: true, sections: [S('Verbal Ability & Reading Comprehension', 24, 3, 1, 40), S('Data Interpretation & Logical Reasoning', 22, 3, 1, 40), S('Quantitative Ability', 22, 3, 1, 40)], note: 'TITA (type-in) questions have no negative marking in the real exam; here they are shown as MCQs.' }],
};
// Year-pattern mocks for exams that had none yet (sections, timing and marking follow the exam's own pattern; questions are our own).
PYQ_PATTERNS['ibps-rrb-clerk-pre'] = ['2025', '2024'].map((year) => ({ year, minutes: 45, sectional: true, sections: [S('Reasoning Ability', 40, 1, 0.25, 25), S('Numerical Ability', 40, 1, 0.25, 20)] }));
PYQ_PATTERNS['rrb-ntpc-cbt1'] = ['2025', '2021'].map((year) => ({ year, minutes: 90, sections: [S('Mathematics', 30, 1, 1 / 3), S('General Intelligence & Reasoning', 30, 1, 1 / 3), S('General Awareness', 40, 1, 1 / 3)] }));
for (const k of ['ap-police-constable-pre', 'ap-police-constable-final']) PYQ_PATTERNS[k] = [{ year: '2026', minutes: 180, sections: [S('English', 30, 1, 0), S('Arithmetic (SSC standard)', 25, 1, 0), S('Reasoning / Mental Ability', 20, 1, 0), S('General Science', 30, 1, 0), S('History of India, Indian Culture & National Movement', 35, 1, 0), S('Indian Geography, Polity & Economy', 35, 1, 0), S('Current Events & Andhra Pradesh GK', 25, 1, 0)], note: 'The 2026 SLPRB AP notification fixes 200 questions, 200 marks and 3 hours with no negative-marking clause, but not the section sizes; sections follow the syllabus headings with sizes close to recent papers.' }];
PYQ_PATTERNS['up-police-constable'] = ['2024'].map((year) => ({ year, minutes: 120, sections: [S('General Hindi (सामान्य हिंदी)', 37, 2, 0.5), S('General Knowledge', 38, 2, 0.5), S('Numerical & Mental Ability', 38, 2, 0.5), S('Mental Aptitude, IQ & Reasoning', 37, 2, 0.5)] }));
for (const k of ['cs', 'ee', 'me', 'ce', 'ec']) PYQ_PATTERNS['gate-' + k] = ['2026', '2025'].map((year) => ({ year, minutes: 180, sections: [S('General Aptitude (1 mark)', 5, 1, 1 / 3), S('General Aptitude (2 marks)', 5, 2, 2 / 3), S('Subject (1 mark)', 25, 1, 1 / 3, undefined, '(1 mark)'), S('Subject (2 marks)', 30, 2, 2 / 3, undefined, '(2 marks)')], note: 'MSQ and NAT questions (no negative marking in the real exam) are shown as single-correct MCQs here.' }));

/** Turn a pattern into an Exam, borrowing topic filters from the exam's own sections by name. */
export function examForPattern(e: Exam, p: PyqPattern): Exam {
  const find = (name: string, like?: string): Section['from'] => {
    const n = name.toLowerCase(); const hit = e.sections.find((s) => s.name.toLowerCase() === n) || e.sections.find((s) => like && s.name.includes(like) && !/aptitude/i.test(s.name)) || e.sections.find((s) => s.name.toLowerCase().includes(n.split(' ')[0])) || e.sections.find((s) => n.includes(s.name.toLowerCase().split(' ')[0]));
    return (hit || e.sections[0]).from;
  };
  const total = p.sections.reduce((a, s) => a + s.count, 0);
  return { ...e, id: e.id, name: `${e.short} — based on the ${p.year} pattern`, minutes: p.minutes, sectional: !!p.sectional, note: [p.note, e.note].filter(Boolean).join(' ') || undefined, desc: `${total} Qs · ${p.minutes} min`, sections: p.sections.map((s) => ({ name: s.name, count: s.count, pos: s.pos, neg: s.neg, time: s.time ? s.time * 60 : undefined, from: find(s.name, s.like) })) };
}

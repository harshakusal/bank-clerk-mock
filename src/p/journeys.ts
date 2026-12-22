// Stage-wise exam journeys. Data-driven: each exam id maps to a journey (list of stages).
// Only stages we are confident about are named specifically; anything that varies by notification is marked `generic`.
import { examById, EXAMS } from './exams';

export type StageKind = 'mock' | 'descriptive' | 'interview' | 'gd' | 'physical' | 'skill' | 'counselling' | 'docs' | 'revision';
export type Preset = 'bank' | 'insurance' | 'upsc' | 'psc' | 'ssb' | 'mba' | 'placement' | 'teaching' | 'technical';
export interface Stage {
  name: string; kind: StageKind; what: string;
  exams?: string[]; // exam ids that have full mocks for this stage
  practice?: { label: string; href: string }[];
  writing?: string[]; // writing prompt types for descriptive practice
  preset?: Preset; physical?: 'rrb-d' | 'ssc-gd' | 'generic'; counselling?: 'josaa' | 'mcc' | 'clat' | 'eapcet' | 'bits' | 'cuet' | 'generic';
  generic?: boolean; // details vary by notification — shown with a "check the notice" label
}
export interface Journey { id: string; title: string; stages: Stage[]; note?: string }

const typing = { label: 'Typing test', href: '#/skills/typing' };
const writingLink = { label: 'Writing practice', href: '#/skills/writing' };
const comm = { label: 'Communication practice', href: '#/skills/communication' };
const tutor = { label: 'AI English tutor (speaking)', href: '#/tutor' };
const ca = { label: 'Current affairs', href: '#/skills/current-affairs' };
const DV: Stage = { name: 'Document verification', kind: 'docs', what: 'Original certificates are checked against your application. Keep everything ready well in advance.' };
const MED: Stage = { name: 'Medical examination', kind: 'docs', what: 'A medical test as per the post’s fitness standards. Standards differ by post — read the notification.', generic: true };
const LPT: Stage = { name: 'Language proficiency test', kind: 'skill', what: 'A qualifying test of the official language of the state you applied for (reading, writing, speaking). Candidates who studied that language in Class 10/12 are usually exempted — check the notice.', practice: [comm] };

const J: Journey[] = [
  { id: 'ibps-po', title: 'IBPS PO', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Qualifying online test: English, Quant, Reasoning with sectional timing. Marks are not added to the final merit.', exams: ['ibps-po-pre'] },
    { name: 'Mains', kind: 'mock', what: 'Objective test (Reasoning & Computer, General/Economy/Banking Awareness, English, Data Analysis) plus a descriptive English test.', exams: ['ibps-po-mains'] },
    { name: 'Descriptive (Letter & Essay)', kind: 'descriptive', what: 'Typed letter and essay in English, taken along with Mains. Short, clear, well-structured writing scores best.', writing: ['Formal letter', 'Essay'] },
    { name: 'Interview', kind: 'interview', what: 'Personal interview by a bank panel. Final merit uses Mains + Interview marks.', preset: 'bank' },
  ] },
  { id: 'sbi-po', title: 'SBI PO', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Qualifying online test: English, Quant and Reasoning.', exams: ['sbi-po-pre'] },
    { name: 'Mains (Objective + Descriptive)', kind: 'mock', what: 'Objective paper plus a descriptive English test (letter & essay).', exams: ['sbi-po-mains'], writing: ['Formal letter', 'Essay'] },
    { name: 'Psychometric test, Group exercise & Interview', kind: 'interview', what: 'Phase III: a psychometric test, a group exercise and a personal interview.', preset: 'bank' },
    { name: 'Group exercise', kind: 'gd', what: 'Part of Phase III. Speak clearly, listen, build on others’ points and help the group reach a conclusion.' },
  ] },
  { id: 'ibps-clerk', title: 'IBPS Clerk', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Qualifying online test: English, Numerical Ability, Reasoning.', exams: ['ibps-clerk-pre'] },
    { name: 'Mains', kind: 'mock', what: 'Final merit is based on Mains marks. No interview for Clerk.', exams: ['ibps-clerk-mains'] },
    LPT, DV,
  ] },
  { id: 'sbi-clerk', title: 'SBI Clerk (Junior Associate)', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Qualifying online test: English, Numerical Ability, Reasoning.', exams: ['sbi-clerk-pre'] },
    { name: 'Mains', kind: 'mock', what: 'Final merit is based on Mains marks. No interview.', exams: ['sbi-clerk-mains'] },
    LPT, DV,
  ] },
  { id: 'rrb-po', title: 'IBPS RRB PO (Officer Scale I)', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Qualifying online test: Reasoning and Quant.', exams: ['ibps-rrb-po-pre'] },
    { name: 'Mains', kind: 'mock', what: 'Reasoning, Quant, General Awareness, English/Hindi and Computer Knowledge.', exams: ['ibps-rrb-po-mains'] },
    { name: 'Interview', kind: 'interview', what: 'Personal interview for Officer Scale I. Know your region’s rural economy and agriculture basics.', preset: 'bank' },
  ] },
  { id: 'rrb-clerk', title: 'IBPS RRB Clerk (Office Assistant)', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Qualifying online test: Reasoning and Numerical Ability.', exams: ['ibps-rrb-clerk-pre'] },
    { name: 'Mains', kind: 'mock', what: 'Final merit on Mains. No interview for Office Assistant.', exams: ['ibps-rrb-clerk-mains'] },
    DV,
  ] },
  { id: 'ibps-so', title: 'IBPS SO (IT Officer / Agriculture Field Officer)', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Qualifying online test: English, Reasoning and Quant (or General Awareness for some posts).', exams: ['ibps-so-it-pre'] },
    { name: 'Mains (Professional knowledge)', kind: 'mock', what: 'Professional knowledge test for your specialisation.', exams: ['ibps-so-it-mains', 'ibps-so-afo-mains'] },
    { name: 'Interview', kind: 'interview', what: 'Personal interview, often with technical questions from your field.', preset: 'technical' },
  ] },
  { id: 'rbi-assistant', title: 'RBI Assistant', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Qualifying online test: English, Numerical Ability, Reasoning.', exams: ['rbi-assistant-pre'] },
    { name: 'Mains', kind: 'mock', what: 'Reasoning, English, Numerical Ability, General Awareness and Computer Knowledge.', practice: [{ label: 'Bank mains style mock (IBPS Clerk Mains)', href: '#/exam/ibps-clerk-mains' }] },
    LPT,
  ] },
  { id: 'rbi-grade-b', title: 'RBI Grade B', stages: [
    { name: 'Phase I', kind: 'mock', what: 'Objective test: General Awareness, Reasoning, English, Quant.', exams: ['rbi-grade-b-ph1'] },
    { name: 'Phase II', kind: 'descriptive', what: 'Economic & Social Issues, Finance & Management (objective + descriptive) and English writing (essay, précis, comprehension).', writing: ['Essay', 'Précis'], practice: [ca] },
    { name: 'Interview', kind: 'interview', what: 'Personal interview. Expect questions on economy, banking regulation and current affairs.', preset: 'bank' },
  ] },
  { id: 'nabard', title: 'NABARD Grade A', stages: [
    { name: 'Phase I', kind: 'mock', what: 'Objective test incl. Reasoning, English, Quant, GA, Economic & Social Issues and ARD.', exams: ['nabard-grade-a-ph1'] },
    { name: 'Phase II', kind: 'descriptive', what: 'Descriptive English writing plus papers on economy and agriculture & rural development.', writing: ['Essay', 'Précis'] },
    { name: 'Interview', kind: 'interview', what: 'Personal interview.', preset: 'bank' },
  ] },
  { id: 'lic-aao', title: 'LIC AAO', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Qualifying online test: Reasoning, Quant, English.', exams: ['lic-aao-pre'] },
    { name: 'Mains (Objective + Descriptive)', kind: 'mock', what: 'Objective test plus a descriptive English test (letter & essay).', writing: ['Formal letter', 'Essay'], practice: [{ label: 'Insurance/bank mains style mock', href: '#/exam/ibps-po-mains' }] },
    { name: 'Interview', kind: 'interview', what: 'Personal interview, followed by a medical exam.', preset: 'insurance' },
  ] },
  { id: 'lic-ado', title: 'LIC ADO', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Qualifying online test.', exams: ['lic-ado-pre'] },
    { name: 'Mains', kind: 'mock', what: 'Reasoning, Quant, GA and Insurance & Financial Marketing awareness.', generic: true },
    { name: 'Interview', kind: 'interview', what: 'Personal interview — sales and people skills matter.', preset: 'insurance' },
  ] },
  { id: 'lic-assistant', title: 'LIC Assistant', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Qualifying online test.', exams: ['lic-assistant-pre'] },
    { name: 'Mains', kind: 'mock', what: 'Final selection is mainly on Mains (plus language test and medical as per notice).', generic: true, practice: [{ label: 'Clerk mains style mock', href: '#/exam/ibps-clerk-mains' }] },
    LPT,
  ] },
  { id: 'niacl-ao', title: 'NIACL AO', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Qualifying online test.', exams: ['niacl-ao-pre'] },
    { name: 'Mains (Objective + Descriptive)', kind: 'mock', what: 'Objective paper plus a descriptive English test (letter & essay).', writing: ['Formal letter', 'Essay'] },
    { name: 'Interview', kind: 'interview', what: 'Personal interview.', preset: 'insurance' },
  ] },
  { id: 'ssc-cgl', title: 'SSC CGL', stages: [
    { name: 'Tier 1', kind: 'mock', what: 'Qualifying objective test: Reasoning, GA, Quant, English.', exams: ['ssc-cgl-t1'] },
    { name: 'Tier 2', kind: 'mock', what: 'Main merit paper (Maths, Reasoning, English, GA, Computer Knowledge) plus the Data Entry Speed Test.', exams: ['ssc-cgl-t2'], practice: [typing] },
    DV,
  ] },
  { id: 'ssc-chsl', title: 'SSC CHSL', stages: [
    { name: 'Tier 1', kind: 'mock', what: 'Qualifying objective test.', exams: ['ssc-chsl-t1'] },
    { name: 'Tier 2 + Skill / Typing test', kind: 'skill', what: 'Objective paper plus a qualifying skill test (typing / data entry speed).', practice: [typing], generic: true },
    DV,
  ] },
  { id: 'ssc-mts', title: 'SSC MTS & Havaldar', stages: [
    { name: 'Computer based exam', kind: 'mock', what: 'Objective test in two sessions.', exams: ['ssc-mts'] },
    { name: 'PET / PST (Havaldar only)', kind: 'physical', what: 'Physical test only for Havaldar posts. Walking and height/chest standards — see the notice.', physical: 'generic' },
    DV,
  ] },
  { id: 'ssc-gd', title: 'SSC GD Constable', stages: [
    { name: 'Computer based exam', kind: 'mock', what: 'Objective test: Reasoning, GK, Maths, English/Hindi.', exams: ['ssc-gd'] },
    { name: 'PET / PST', kind: 'physical', what: 'Race plus height/chest measurement.', physical: 'ssc-gd' },
    MED, DV,
  ] },
  { id: 'ssc-cpo', title: 'SSC CPO (SI)', stages: [
    { name: 'Paper I', kind: 'mock', what: 'Objective test.', exams: ['ssc-cpo-p1'] },
    { name: 'PET / PST', kind: 'physical', what: 'Running, long jump, high jump, shot put (men) and height/chest standards.', physical: 'generic' },
    { name: 'Paper II (English)', kind: 'mock', what: 'English language & comprehension.', practice: [{ label: 'English practice', href: '#/learn/english' }] },
    MED,
  ] },
  { id: 'ssc-je', title: 'SSC JE', stages: [
    { name: 'Paper 1', kind: 'mock', what: 'Objective: Reasoning, GA and your engineering branch.', exams: ['ssc-je-ce', 'ssc-je-me', 'ssc-je-ee', 'ssc-je-p1'] },
    { name: 'Paper 2 (conventional)', kind: 'descriptive', what: 'Descriptive technical paper in your branch.', writing: ['Technical answer'] },
    DV,
  ] },
  { id: 'ssc-steno', title: 'SSC Stenographer', stages: [
    { name: 'Computer based exam', kind: 'mock', what: 'Objective test.', exams: ['ssc-steno'] },
    { name: 'Skill test (stenography)', kind: 'skill', what: 'Dictation and transcription at the prescribed speed. Practise typing accuracy daily.', practice: [typing] },
    DV,
  ] },
  { id: 'rrb-ntpc', title: 'RRB NTPC', stages: [
    { name: 'CBT 1', kind: 'mock', what: 'Objective test: Maths, Reasoning, General Awareness.', exams: ['rrb-ntpc-cbt1'] },
    { name: 'CBT 2', kind: 'mock', what: 'Post-level objective test.', exams: ['rrb-ntpc-cbt2'] },
    { name: 'Typing skill test / CBAT', kind: 'skill', what: 'Typing test for clerical posts; aptitude test (CBAT) for posts like Station Master / Traffic Assistant. Depends on the post.', practice: [typing], generic: true },
    { ...DV, name: 'Document verification & medical' },
  ] },
  { id: 'rrb-group-d', title: 'RRB Group D', stages: [
    { name: 'CBT', kind: 'mock', what: 'Objective test: Maths, Reasoning, General Science, GA.', exams: ['rrb-group-d'] },
    { name: 'PET', kind: 'physical', what: 'Weight-carry and running test.', physical: 'rrb-d' },
    { ...DV, name: 'Document verification & medical' },
  ] },
  { id: 'rrb-alp', title: 'RRB ALP', stages: [
    { name: 'CBT 1', kind: 'mock', what: 'Objective screening test.', exams: ['rrb-alp-cbt1'] },
    { name: 'CBT 2', kind: 'mock', what: 'Part A (Maths, Reasoning, Science) + Part B (trade, qualifying).', generic: true },
    { name: 'CBAT (aptitude test)', kind: 'skill', what: 'Computer based psychological aptitude test. Accuracy and calm matter more than speed.' },
    { ...DV, name: 'Document verification & medical' },
  ] },
  { id: 'rrb-je', title: 'RRB JE', stages: [
    { name: 'CBT 1', kind: 'mock', what: 'Objective test: Maths, Reasoning, GA, General Science.', exams: ['rrb-je-cbt1'] },
    { name: 'CBT 2', kind: 'mock', what: 'Technical abilities of your branch + GA, Physics & Chemistry, Computer, Environment.', exams: ['rrb-je-cbt2-ce', 'rrb-je-cbt2-me', 'rrb-je-cbt2-ee', 'rrb-je-cbt2-ec'] },
    { ...DV, name: 'Document verification & medical' },
  ] },
  { id: 'upsc-cse', title: 'UPSC Civil Services', stages: [
    { name: 'Prelims', kind: 'mock', what: 'GS Paper I (merit) and CSAT Paper II (qualifying, 33%). Screening only.', exams: ['upsc-cse-gs1', 'upsc-csat'] },
    { name: 'Mains (written)', kind: 'descriptive', what: 'Essay, GS I–IV, two optional papers and two qualifying language papers — all descriptive answers.', writing: ['Essay (UPSC)', 'GS answer (150 words)', 'GS answer (250 words)'], practice: [ca] },
    { name: 'Personality Test (Interview)', kind: 'interview', what: 'Board interview on your DAF (education, hometown, hobbies), current affairs and your views. Honesty and balance matter.', preset: 'upsc' },
  ] },
  { id: 'upsc-capf', title: 'UPSC CAPF (AC)', stages: [
    { name: 'Paper I', kind: 'mock', what: 'General Ability & Intelligence (objective).', exams: ['upsc-capf-p1'] },
    { name: 'Paper II', kind: 'descriptive', what: 'General Studies, Essay and Comprehension (descriptive).', writing: ['Essay', 'Précis'] },
    { name: 'Physical & medical standards tests', kind: 'physical', what: 'Physical efficiency test and medical standards.', physical: 'generic' },
    { name: 'Interview / Personality test', kind: 'interview', what: 'Personality test by UPSC.', preset: 'upsc' },
  ] },
  { id: 'cds', title: 'CDS', stages: [
    { name: 'Written exam', kind: 'mock', what: 'English, General Knowledge and Elementary Maths (Maths not for OTA).', exams: ['cds-english', 'cds-gk', 'cds-maths'] },
    { name: 'SSB interview', kind: 'interview', what: 'A multi-day SSB: screening (OIR + PPDT), psychology tests, GTO tasks and a personal interview.', preset: 'ssb' },
    { name: 'Group tasks (GTO)', kind: 'gd', what: 'Group discussion, group planning, outdoor tasks. Team play beats solo heroics.' },
    MED,
  ] },
  { id: 'nda', title: 'NDA', stages: [
    { name: 'Written exam', kind: 'mock', what: 'Mathematics and General Ability Test.', exams: ['nda-maths', 'nda-gat'] },
    { name: 'SSB interview', kind: 'interview', what: 'A multi-day SSB: screening, psychology, GTO tasks and interview.', preset: 'ssb' },
    { name: 'Group tasks (GTO)', kind: 'gd', what: 'Group discussion and group tasks at the SSB.' },
    MED,
  ] },
  { id: 'afcat', title: 'AFCAT', stages: [
    { name: 'Online test', kind: 'mock', what: 'Objective test: GA, English, Numerical Ability, Reasoning & Military Aptitude.', exams: ['afcat'] },
    { name: 'AFSB interview', kind: 'interview', what: 'Air Force Selection Board: screening, psychology, group tests, interview (CPSS for flying branch).', preset: 'ssb' },
    MED,
  ] },
  { id: 'agniveer-vayu', title: 'Agniveer Vayu', stages: [
    { name: 'Phase 1: Online test', kind: 'mock', what: 'Objective test.', exams: ['agniveer-vayu-sci'] },
    { name: 'Phase 2: Physical fitness & adaptability tests', kind: 'physical', what: 'Physical fitness test and adaptability test.', physical: 'generic' },
    MED,
  ] },
  { id: 'agniveer-army', title: 'Agniveer Army (GD)', stages: [
    { name: 'Common entrance exam (online)', kind: 'mock', what: 'Objective test.', exams: ['agniveer-army-gd'] },
    { name: 'Recruitment rally (physical)', kind: 'physical', what: 'Physical fitness and measurement tests at the rally.', physical: 'generic' },
    MED,
  ] },
  { id: 'psc-g1', title: 'State PSC Group 1', note: 'Stages differ between states and posts. This is the common pattern — confirm with your state PSC notification.', stages: [
    { name: 'Prelims', kind: 'mock', what: 'Objective screening test.', exams: ['tspsc-g1-pre', 'state-psc-generic'] },
    { name: 'Mains (descriptive)', kind: 'descriptive', what: 'Descriptive papers: essay and general studies answers.', writing: ['Essay', 'GS answer (150 words)', 'GS answer (250 words)'], practice: [ca] },
    { name: 'Interview (where applicable)', kind: 'interview', what: 'Some states/posts have an interview; others select on Mains alone.', preset: 'psc', generic: true },
  ] },
  { id: 'psc-g2', title: 'State PSC Group 2', note: 'Stages differ between states. Confirm with your state PSC notification.', stages: [
    { name: 'Screening / Prelims', kind: 'mock', what: 'Objective screening test.', exams: ['appsc-g2-pre'] },
    { name: 'Mains', kind: 'mock', what: 'Objective/descriptive main papers depending on the state.', generic: true, writing: ['GS answer (150 words)'] },
    { name: 'Interview / skill test (some posts)', kind: 'interview', what: 'Only for some posts — check the notice.', preset: 'psc', generic: true },
  ] },
  { id: 'psc-g4', title: 'State PSC Group 4', stages: [
    { name: 'Written exam', kind: 'mock', what: 'Objective papers.', exams: ['tspsc-g4-p1'] },
    DV,
  ] },
  { id: 'teaching', title: 'Teaching (TET → recruitment)', note: 'A TET is an eligibility test; jobs come through separate recruitment exams.', stages: [
    { name: 'TET / CTET (eligibility)', kind: 'mock', what: 'Qualify the TET to become eligible to apply for teacher posts.', exams: ['ctet-p1', 'ctet-p2-ms', 'ctet-p2-sst', 'ts-tet-p1'] },
    { name: 'Recruitment exam', kind: 'mock', what: 'KVS, DSSSB, state DSC/TRT and similar recruitment tests.', exams: ['kvs-prt', 'dsssb-prt'] },
    { name: 'Interview / teaching demo (some posts)', kind: 'interview', what: 'Some recruitments include an interview or classroom demo — check the notice.', preset: 'teaching', generic: true },
    DV,
  ] },
  { id: 'police', title: 'Police Constable / SI', note: 'Physical standards and stages differ by state and post. Always follow your recruitment board’s notice.', stages: [
    { name: 'Preliminary written test', kind: 'mock', what: 'Objective screening test.', exams: ['ap-police-constable-pre', 'police-ts-ap-pre', 'police-si-ts', 'delhi-police-const', 'up-police-constable', 'bihar-police-constable', 'rajasthan-police-constable', 'maharashtra-police-bharti', 'state-police-constable-generic', 'rpf-constable', 'rpf-si'] },
    { name: 'Physical tests (PMT / PET)', kind: 'physical', what: 'Measurements plus running/jumping events.', physical: 'generic' },
    { name: 'Final written exam', kind: 'mock', what: 'Main written test (where applicable).', exams: ['ap-police-constable-final'], generic: true },
    { ...DV, name: 'Document verification & medical' },
  ] },
  { id: 'jee', title: 'JEE (Main → Advanced → JoSAA)', stages: [
    { name: 'JEE Main', kind: 'mock', what: 'Physics, Chemistry, Maths. Score/percentile decides NIT/IIIT admission and eligibility for JEE Advanced.', exams: ['jee-main'] },
    { name: 'JEE Advanced', kind: 'mock', what: 'For IIT admission. Two papers, tricky multi-concept questions.', exams: ['jee-adv-style'] },
    { name: 'JoSAA counselling', kind: 'counselling', what: 'Common seat allocation for IITs, NITs, IIITs and GFTIs. Fill choices carefully.', counselling: 'josaa' },
  ] },
  { id: 'eapcet', title: 'EAPCET (TS / AP)', stages: [
    { name: 'EAPCET exam', kind: 'mock', what: 'State engineering / agriculture & pharmacy entrance.', exams: ['ts-eapcet-e', 'ap-eapcet-e', 'eapcet-am'] },
    { name: 'Web counselling', kind: 'counselling', what: 'State web counselling: certificate verification, web options, seat allotment, reporting.', counselling: 'eapcet' },
  ] },
  { id: 'bitsat', title: 'BITSAT', stages: [
    { name: 'BITSAT', kind: 'mock', what: 'Online test for BITS Pilani, Goa and Hyderabad campuses.', exams: ['bitsat'] },
    { name: 'Admission (iterations)', kind: 'counselling', what: 'Apply with your preferences; seats are allotted in iterations by score.', counselling: 'bits' },
  ] },
  { id: 'neet', title: 'NEET UG → counselling', stages: [
    { name: 'NEET UG', kind: 'mock', what: 'Physics, Chemistry, Biology. One exam for MBBS/BDS and more.', exams: ['neet-ug'] },
    { name: 'Counselling (MCC + state)', kind: 'counselling', what: 'MCC runs All India Quota counselling; your state runs state-quota counselling. Register for both.', counselling: 'mcc' },
  ] },
  { id: 'cat', title: 'CAT → WAT / GD / PI', stages: [
    { name: 'CAT', kind: 'mock', what: 'VARC, DILR and Quant with sectional timing.', exams: ['cat'] },
    { name: 'WAT (written ability test)', kind: 'descriptive', what: 'A short essay on a topic given on the spot (many IIMs use WAT).', writing: ['WAT (200 words)'] },
    { name: 'Group discussion (some B-schools)', kind: 'gd', what: 'Some institutes use GD instead of / along with WAT.', generic: true },
    { name: 'Personal interview', kind: 'interview', what: 'Questions on you, your academics/work, why MBA, current affairs.', preset: 'mba' },
  ] },
  { id: 'mat', title: 'MAT → GD / PI', stages: [
    { name: 'MAT', kind: 'mock', what: 'Management aptitude test.', exams: ['mat'] },
    { name: 'GD / WAT (institute-specific)', kind: 'gd', what: 'Each institute runs its own selection rounds.', generic: true },
    { name: 'Personal interview', kind: 'interview', what: 'Institute interview.', preset: 'mba' },
  ] },
  { id: 'clat', title: 'CLAT → counselling', stages: [
    { name: 'CLAT UG', kind: 'mock', what: 'English, Current Affairs & GK, Legal Reasoning, Logical Reasoning, Quantitative Techniques.', exams: ['clat-ug'] },
    { name: 'CLAT counselling', kind: 'counselling', what: 'Centralised counselling by the Consortium of NLUs.', counselling: 'clat' },
  ] },
  { id: 'cuet', title: 'CUET UG → admissions', stages: [
    { name: 'CUET UG', kind: 'mock', what: 'Language, domain subjects and General Test as required by your course.', exams: ['cuet-gt', 'cuet-english', 'cuet-physics', 'cuet-chemistry', 'cuet-biology', 'cuet-maths'] },
    { name: 'University admission portals', kind: 'counselling', what: 'Each university runs its own admission process using CUET scores.', counselling: 'cuet' },
  ] },
  { id: 'placement', title: 'Campus / off-campus placements', note: 'Typical hiring rounds; companies differ.', stages: [
    { name: 'Online aptitude test', kind: 'mock', what: 'Quant, reasoning, verbal, sometimes coding.', exams: ['placement-aptitude'] },
    { name: 'Technical round', kind: 'mock', what: 'Core subjects / coding questions.', exams: ['btech-cs-core', 'btech-core-eee', 'btech-core-mech-civil'] },
    { name: 'Group discussion (some companies)', kind: 'gd', what: 'Some mass recruiters use GD.', generic: true },
    { name: 'Technical & HR interview', kind: 'interview', what: 'Projects, basics of your field, and HR questions.', preset: 'placement' },
  ] },
  { id: 'gate', title: 'Engineering practice → GATE / PSU', note: 'GATE scores are used for M.Tech admissions and by many PSUs; PSU selection rounds vary.', stages: [
    { name: 'Subject practice & mocks', kind: 'mock', what: 'Engineering maths and core subjects.', exams: ['btech-eng-maths', 'btech-cs-core', 'btech-core-eee', 'btech-core-mech-civil'] },
    { name: 'GATE (your paper)', kind: 'mock', what: 'Full GATE-pattern mocks for every paper: 65 questions, 3 hours, negative marking on MCQs.', exams: EXAMS.filter((e) => e.id.startsWith('gate-')).map((e) => e.id) },
    { name: 'PSU GD / interview or IIT interview (some)', kind: 'interview', what: 'Shortlisted candidates may face a GD and/or interview — varies by PSU/institute.', preset: 'technical', generic: true },
  ] },
  { id: 'engg-jobs', title: 'Engineering jobs (ESE / JE / AE / PSU / ISRO / BARC)', note: 'Stages differ by recruiter — check the notification. Many PSUs, BARC and DRDO also shortlist through GATE.', stages: [
    { name: 'Written / CBT', kind: 'mock', what: 'General studies and aptitude plus your branch technical paper.', exams: EXAMS.filter((e) => e.cat === 'Engineering Jobs').map((e) => e.id) },
    { name: 'Conventional / descriptive paper (some exams)', kind: 'descriptive', what: 'ESE Mains and some state AE exams have descriptive technical papers.', writing: ['Technical answer'], generic: true },
    { name: 'Interview / personality test (some exams)', kind: 'interview', what: 'ESE, PSUs, ISRO and BARC hold interviews.', preset: 'technical', generic: true },
    DV,
  ] },
  { id: 'diploma', title: 'POLYCET / ECET → counselling', stages: [
    { name: 'Entrance test', kind: 'mock', what: 'POLYCET after Class 10; ECET after diploma for B.Tech lateral entry.', exams: EXAMS.filter((e) => e.cat === 'Diploma & Polytechnic').map((e) => e.id) },
    { name: 'Web counselling', kind: 'counselling', what: 'State online counselling with certificate verification and web options.', counselling: 'generic' },
  ] },
  { id: 'pg-professional', title: 'PG, NET & professional entrances', note: 'Each exam has its own admission or qualifying process — check the official site.', stages: [
    { name: 'Entrance / qualifying test', kind: 'mock', what: 'ICET, LAWCET, EdCET, PGECET, UGC NET/SET, CSIR NET Part A, CA Foundation and design aptitude practice.', exams: EXAMS.filter((e) => e.cat === 'PG, NET & Professional').map((e) => e.id) },
    { name: 'Counselling / admission / next stage', kind: 'counselling', what: 'State counselling, university admission, or the next level of the professional course.', counselling: 'generic', generic: true },
  ] },
  { id: 'pharma-med-agri', title: 'Pharmacy, nursing, NEET PG & agriculture', note: 'Practice papers — some subject banks are still small.', stages: [
    { name: 'Entrance / recruitment test', kind: 'mock', what: 'GPAT, NEET PG (pre-clinical practice), nursing, agriculture and IBPS AFO.', exams: EXAMS.filter((e) => e.cat === 'Pharmacy, Nursing & Agriculture').map((e) => e.id) },
    { name: 'Counselling / interview', kind: 'counselling', what: 'Counselling for admissions; interview for jobs such as IBPS AFO.', counselling: 'generic', generic: true },
  ] },
  { id: 'govt-jobs', title: 'Central & state government jobs', note: 'Stages vary by recruiter — check the notification.', stages: [
    { name: 'Written test', kind: 'mock', what: 'Objective test of GK, English, reasoning and arithmetic (varies).', exams: EXAMS.filter((e) => e.cat === 'Central & State Govt Jobs').map((e) => e.id) },
    { name: 'Skill test / Phase II (some posts)', kind: 'skill', what: 'Typing or computer test for clerical posts; Phase II for officer posts.', practice: [typing], generic: true },
    DV,
  ] },
  { id: 'boards', title: 'Board exams', stages: [
    { name: 'Concepts & chapter practice', kind: 'revision', what: 'Finish chapters with practice questions; make short notes.', practice: [{ label: 'Learn subjects', href: '#/learn' }] },
    { name: 'Pre-board mocks', kind: 'mock', what: 'Full papers under time. Review every mistake.', exams: ['c10-full', 'c10-maths', 'c10-science', 'c10-social', 'c10-english', 'inter1-mpc', 'inter2-mpc', 'inter-bipc', 'c12-pcm', 'c12-pcb'] },
    { name: 'Practicals & internal assessment', kind: 'skill', what: 'Record work, viva and practicals as per your board.', generic: true },
    { name: 'Final revision', kind: 'revision', what: 'Formula sheets, previous papers and sleep well before exams.' },
  ] },
];

const MAP: Record<string, string> = {
  'ibps-po-pre': 'ibps-po', 'ibps-po-mains': 'ibps-po', 'sbi-po-pre': 'sbi-po', 'sbi-po-mains': 'sbi-po', 'ibps-clerk-pre': 'ibps-clerk', 'ibps-clerk-mains': 'ibps-clerk',
  'sbi-clerk-pre': 'sbi-clerk', 'sbi-clerk-mains': 'sbi-clerk', 'ibps-rrb-po-pre': 'rrb-po', 'ibps-rrb-po-mains': 'rrb-po', 'ibps-rrb-clerk-pre': 'rrb-clerk', 'ibps-rrb-clerk-mains': 'rrb-clerk',
  'ibps-so-it-pre': 'ibps-so', 'ibps-so-it-mains': 'ibps-so', 'rbi-assistant-pre': 'rbi-assistant', 'rbi-grade-b-ph1': 'rbi-grade-b', 'nabard-grade-a-ph1': 'nabard',
  'lic-aao-pre': 'lic-aao', 'lic-ado-pre': 'lic-ado', 'lic-assistant-pre': 'lic-assistant', 'niacl-ao-pre': 'niacl-ao',
  'ssc-cgl-t1': 'ssc-cgl', 'ssc-cgl-t2': 'ssc-cgl', 'ssc-chsl-t1': 'ssc-chsl', 'ssc-mts': 'ssc-mts', 'ssc-gd': 'ssc-gd', 'ssc-cpo-p1': 'ssc-cpo', 'ssc-je-p1': 'ssc-je', 'ssc-steno': 'ssc-steno',
  'rrb-ntpc-cbt1': 'rrb-ntpc', 'rrb-ntpc-cbt2': 'rrb-ntpc', 'rrb-group-d': 'rrb-group-d', 'rrb-alp-cbt1': 'rrb-alp', 'rrb-je-cbt1': 'rrb-je',
  'upsc-cse-gs1': 'upsc-cse', 'upsc-csat': 'upsc-cse', 'upsc-capf-p1': 'upsc-capf', 'cds-english': 'cds', 'cds-gk': 'cds', 'cds-maths': 'cds', 'nda-maths': 'nda', 'nda-gat': 'nda', afcat: 'afcat',
  'agniveer-vayu-sci': 'agniveer-vayu', 'agniveer-army-gd': 'agniveer-army', 'appsc-g2-pre': 'psc-g2', 'tspsc-g1-pre': 'psc-g1', 'tspsc-g4-p1': 'psc-g4', 'state-psc-generic': 'psc-g1',
  'ctet-p1': 'teaching', 'ctet-p2-ms': 'teaching', 'ctet-p2-sst': 'teaching', 'ts-tet-p1': 'teaching', 'kvs-prt': 'teaching', 'dsssb-prt': 'teaching',
  'ap-police-constable-pre': 'police', 'ap-police-constable-final': 'police', 'police-ts-ap-pre': 'police', 'police-si-ts': 'police', 'delhi-police-const': 'police', 'up-police-constable': 'police', 'bihar-police-constable': 'police', 'rajasthan-police-constable': 'police', 'maharashtra-police-bharti': 'police', 'state-police-constable-generic': 'police', 'rpf-constable': 'police', 'rpf-si': 'police', 'ib-acio-t1': 'govt-jobs', 'rrb-technician-gr3': 'rrb-alp', 'cmat': 'cat', 'state-tet-generic': 'teaching', 'appsc-g4-p1': 'psc-g4', 'mht-cet-pcm': 'jee', 'ugc-net-cs-p2': 'pg-professional', 'jee-main': 'jee', 'jee-adv-style': 'jee', 'ts-eapcet-e': 'eapcet', 'ap-eapcet-e': 'eapcet', 'eapcet-am': 'eapcet',
  bitsat: 'bitsat', 'neet-ug': 'neet', cat: 'cat', mat: 'mat', 'clat-ug': 'clat', 'placement-aptitude': 'placement', 'btech-cs-core': 'placement', 'btech-eng-maths': 'gate', 'btech-core-eee': 'gate', 'btech-core-mech-civil': 'gate',
  'ssc-je-ce': 'ssc-je', 'ssc-je-me': 'ssc-je', 'ssc-je-ee': 'ssc-je', 'rrb-je-cbt2-ce': 'rrb-je', 'rrb-je-cbt2-me': 'rrb-je', 'rrb-je-cbt2-ee': 'rrb-je', 'rrb-je-cbt2-ec': 'rrb-je', 'appsc-g1-pre': 'psc-g1', 'state-psc-g1-generic': 'psc-g1', 'tspsc-g2-p1': 'psc-g2', 'state-psc-g2-generic': 'psc-g2', 'tspsc-g3-p1': 'psc-g4', 'tnpsc-g4': 'psc-g4', 'state-psc-g3-g4-generic': 'psc-g4', 'ibps-so-afo-mains': 'ibps-so',
};
const BY_CAT: Record<string, string> = { Banking: 'ibps-po', Insurance: 'lic-aao', SSC: 'ssc-cgl', Railways: 'rrb-ntpc', 'UPSC & Defence': 'upsc-cse', 'State PSC': 'psc-g1', Teaching: 'teaching', Police: 'police', 'Engineering Entrance': 'jee', 'Medical Entrance': 'neet', 'MBA & Law': 'cat', 'University Entrance': 'cuet', 'GATE & Engineering': 'gate', 'B.Tech & Placements': 'placement', 'Engineering Jobs': 'engg-jobs', 'Diploma & Polytechnic': 'diploma', 'PG, NET & Professional': 'pg-professional', 'Pharmacy, Nursing & Agriculture': 'pharma-med-agri', 'Central & State Govt Jobs': 'govt-jobs' };

export const JOURNEYS = J;
export const journeyById = (id: string) => J.find((j) => j.id === id);
export function journeyFor(examId: string): Journey | undefined {
  const e = examById(examId); if (!e) return journeyById(examId);
  const id = MAP[examId] || (/^(c10|c12|inter)/.test(examId) ? 'boards' : BY_CAT[e.cat] || (/class|inter/i.test(e.cat) ? 'boards' : ''));
  return id ? journeyById(id) : undefined;
}
/** Index of the stage that contains this exam's mock (to open the right tab). */
export const stageOf = (j: Journey, examId: string) => Math.max(0, j.stages.findIndex((s) => s.exams?.includes(examId)));
export const examExists = (id: string) => EXAMS.some((e) => e.id === id);

// ---------------- content modules ----------------
export interface QA { q: string; a: string }
export const INTERVIEW: Record<Preset, { title: string; qa: QA[]; tips: string[] }> = {
  bank: { title: 'Bank interview', qa: [
    { q: 'Tell me about yourself.', a: 'Keep it to 60–90 seconds: name, hometown, education, any work or projects, one strength with an example, and why banking. End with what you want to do next.' },
    { q: 'Why do you want to join a bank / this bank?', a: 'Stable public service career, chance to serve customers directly, growth through promotions and transfers. Mention one real fact about the bank you learnt yourself (e.g. its focus areas).' },
    { q: 'You are an engineer. Why banking?', a: 'Banks are now technology-driven (UPI, digital lending, cyber security). My analytical and tech skills help in operations and customer service. Say it calmly — it is a normal question, not a trap.' },
    { q: 'What is the repo rate? Who decides it?', a: 'The rate at which RBI lends short-term money to banks. It is decided by RBI’s Monetary Policy Committee. Check the current value just before your interview.' },
    { q: 'What is NPA?', a: 'A loan becomes a Non-Performing Asset when interest or principal is overdue for more than 90 days. Banks must keep provisions for it.' },
    { q: 'What is KYC and why is it needed?', a: 'Know Your Customer — verifying identity and address. It prevents fraud, money laundering and misuse of accounts.' },
    { q: 'An angry customer shouts at you at the counter. What will you do?', a: 'Stay calm, listen fully, apologise for the trouble, solve what I can quickly, escalate the rest with a clear timeline, and follow up.' },
    { q: 'Are you ready to work in a rural branch / be transferred?', a: 'Yes. Rural postings teach the most about customers and priority-sector lending. I am flexible about location.' },
    { q: 'What is financial inclusion? Give an example.', a: 'Bringing banking to everyone, especially the poor and rural people. Example: PM Jan Dhan Yojana accounts, UPI and business correspondents.' },
    { q: 'Where do you see yourself in five years?', a: 'Having cleared internal promotion exams, handling a branch department well, and known for good customer service.' },
  ], tips: ['Revise your own form details (hobbies, hometown, graduation subjects) — most questions start there.', 'Know current repo rate, CRR, SLR, inflation and one recent RBI decision.', 'Formal clothes, reach early, carry all documents and copies.', 'Answer in short, honest sentences. Say “I am not sure, sir/madam” rather than guessing.', 'Greet the panel, sit when asked, maintain eye contact, thank them at the end.'] },
  insurance: { title: 'Insurance interview', qa: [
    { q: 'Tell me about yourself.', a: 'Brief introduction: education, background, one strength with a real example, and why insurance.' },
    { q: 'Why insurance sector?', a: 'Insurance protects families and businesses from financial shocks. It is a growing sector with low penetration in India, so there is a big role to play.' },
    { q: 'What is the difference between life and general insurance?', a: 'Life insurance covers the risk of death (and may include savings). General insurance covers non-life risks like health, motor, fire, travel.' },
    { q: 'What is a premium? What is a claim?', a: 'Premium is the amount paid for the policy. A claim is the request to the insurer for payment when the insured event happens.' },
    { q: 'Who regulates insurance in India?', a: 'IRDAI — the Insurance Regulatory and Development Authority of India.' },
    { q: 'How will you convince someone who says insurance is a waste of money?', a: 'Listen first, then explain with a simple example: a small premium protects the family from a big loss. Suggest a plan that fits their budget; never pressure.' },
  ], tips: ['Know basic insurance terms (premium, sum assured, claim, reinsurance).', 'Know the company’s main products and one recent development.', 'Show people skills and honesty — no mis-selling.'] },
  upsc: { title: 'UPSC personality test', qa: [
    { q: 'Tell us about your hometown/district — one strength and one problem.', a: 'Pick one real strength (e.g. a crop, industry or heritage) and one real problem (e.g. water, migration). Suggest a practical, balanced solution.' },
    { q: 'Why civil services, when you are an engineer/doctor?', a: 'Wider impact: policies reach lakhs of people. My training in problem-solving and evidence-based thinking helps in administration. Give one real experience that motivated you.' },
    { q: 'Your hobby is reading. What are you reading now?', a: 'Only list hobbies you truly have. Name a book, its main idea and what you learnt. Be ready for follow-ups.' },
    { q: 'A senior asks you to do something wrong. What will you do?', a: 'Politely explain the rule, ask for written instructions, record my objection, and escalate through proper channels if needed. Stay respectful and lawful.' },
    { q: 'Give your view on a current controversial issue.', a: 'Show both sides with facts, then give a balanced, constitutional view. Avoid extreme positions or party politics.' },
    { q: 'What will you do in your first month as a District Collector?', a: 'Understand the district (data, field visits), meet people and officials, fix urgent public grievances, and prioritise 2–3 measurable goals.' },
  ], tips: ['Read your DAF line by line; every word can become a question.', 'It is a personality test — honesty, balance and calm matter more than facts.', 'Saying “I don’t know” honestly is fine.', 'Follow major news of the last 6 months from a standard newspaper.', 'Practise mock interviews and record yourself.'] },
  psc: { title: 'State PSC interview', qa: [
    { q: 'Tell us about yourself and your district.', a: 'Brief introduction, then one strength and one development need of your district with a practical idea.' },
    { q: 'Why do you want to serve the state government?', a: 'To work close to people, using local language and understanding, on schemes that change lives directly.' },
    { q: 'Name two flagship welfare schemes of the state and their purpose.', a: 'Pick two current schemes you know well; explain who benefits and one implementation challenge.' },
    { q: 'How will you handle corruption in your office?', a: 'Lead by example, make processes transparent and time-bound (e-office, citizen charters), and act strictly on complaints.' },
  ], tips: ['Know your state’s history, geography, economy and current schemes.', 'Answer in simple clear language; regional language may be allowed — check.', 'Stay neutral on political topics.'] },
  ssb: { title: 'SSB interview', qa: [
    { q: 'Tell me about yourself (family, school, friends, hobbies).', a: 'Speak naturally and in order: family, education, achievements, hobbies, sports, friends. Be truthful — the IO cross-checks with your PIQ form.' },
    { q: 'Why do you want to join the Armed Forces?', a: 'A real reason: service, discipline, challenge, leadership. A personal story (a relative, NCC, an event) makes it genuine.' },
    { q: 'What are your strengths and weaknesses?', a: 'Two strengths with examples. One real weakness and what you are doing to improve it.' },
    { q: 'What will you do if you fail this time?', a: 'Analyse what went wrong, improve, and try again. Have a backup plan but stay committed.' },
  ], tips: ['Fill the PIQ form honestly; the interview is based on it.', 'Be yourself — psychologists look for consistency across tests.', 'Daily running and basic fitness help in GTO tasks.', 'Read newspapers for current affairs and defence news.'] },
  mba: { title: 'MBA personal interview', qa: [
    { q: 'Tell me about yourself.', a: 'A structured 90-second story: background, education, work/projects, one achievement with numbers, and why MBA now.' },
    { q: 'Why MBA? Why this institute?', a: 'Link your past (skills) to a clear goal (role/industry) and say what gap the MBA fills. Mention specific courses/clubs of the institute.' },
    { q: 'Explain your final-year project / your work in simple words.', a: 'Problem, what you did, result with numbers, what you learnt. Make it understandable to a non-expert.' },
    { q: 'A current business news question (e.g. a merger, a policy).', a: 'State the facts, likely reasons, and one impact on customers or the industry. It’s fine to say you are not fully sure.' },
  ], tips: ['Know your academic subjects — graduation basics are commonly asked.', 'Read business news daily for 2–3 months.', 'Prepare examples for leadership, failure and teamwork.'] },
  placement: { title: 'Technical & HR interview', qa: [
    { q: 'Tell me about yourself.', a: 'Name, degree, key skills, one strong project with your role and result, and the role you want.' },
    { q: 'Explain your best project.', a: 'Problem → your approach → tech used → challenges → result. Be ready to draw the architecture and justify choices.' },
    { q: 'Why should we hire you?', a: 'Match 2–3 of your skills to their job description with evidence, and show eagerness to learn.' },
    { q: 'Are you willing to relocate / work in shifts?', a: 'Answer honestly; if yes, say so clearly and positively.' },
    { q: 'Do you have any questions for us?', a: 'Ask about the team, the work you would do in the first months, and training. Avoid asking only about salary.' },
  ], tips: ['Revise basics: OOP, DBMS, OS, networks (for CS) or your core subjects.', 'Practise coding/aptitude daily before the drive.', 'Keep your resume to one page and know every line on it.'] },
  teaching: { title: 'Teacher interview / demo', qa: [
    { q: 'Why do you want to be a teacher?', a: 'A genuine reason — love for the subject and for helping children learn. Give one example of teaching someone.' },
    { q: 'How will you handle a slow learner?', a: 'Find the exact difficulty, use simple examples and activities, give extra practice and encouragement, and inform parents.' },
    { q: 'How will you manage an indisciplined class?', a: 'Set clear rules early, keep lessons engaging, praise good behaviour, talk to the student privately, and stay consistent.' },
    { q: 'What is CCE / child-centred learning?', a: 'Continuous assessment through activities and observation, and lessons built around how children learn best, not just exams.' },
  ], tips: ['For a demo: a 5–10 minute lesson with a hook, explanation, activity and quick recap.', 'Use the board neatly; ask questions to involve students.', 'Know NEP 2020 basics.'] },
  technical: { title: 'Technical interview', qa: [
    { q: 'Introduce yourself and your specialisation.', a: 'Education, specialisation, projects/work, and one technical strength with an example.' },
    { q: 'Explain a core concept of your branch in simple words.', a: 'Start with a one-line definition, then a real example, then one formula/diagram if needed.' },
    { q: 'Describe a technical problem you solved.', a: 'Problem, root cause, what you tried, final fix, and what you learnt.' },
    { q: 'Why this organisation?', a: 'Link its work to your skills and the kind of problems you want to solve.' },
  ], tips: ['Revise fundamentals of your branch — interviewers go deep on basics.', 'Be honest when you don’t know; explain how you would find out.', 'Carry your project report and certificates.'] },
};

export const GD_TIPS = ['Start only if you have a clear point; otherwise speak second or third with a fresh angle.', 'Use facts and examples, not just opinions.', 'Listen and build on others: “Adding to what she said…”.', 'Don’t interrupt or raise your voice; calm confidence scores.', 'Bring the group back to the topic if it drifts.', 'If asked, summarise the main points neutrally at the end.', 'Practise with friends on topics like work from home, EVs, social media regulation, UPI and digital India.'];

export const PHYSICAL: Record<'rrb-d' | 'ssc-gd' | 'generic', { title: string; rows?: [string, string, string][]; points: string[] }> = {
  'rrb-d': { title: 'RRB Group D — PET (as in recent notifications)', rows: [['Weight carry', '35 kg for 100 m in 2 min (one chance, without putting down)', '20 kg for 100 m in 2 min'], ['Running', '1000 m in 4 min 15 s (one chance)', '1000 m in 5 min 40 s']], points: ['Ex-servicemen are exempted from PET in recent notices.', 'Train weekly: interval runs, loaded walks with a backpack, strength work.', 'Standards can change — confirm in the current CEN notice.'] },
  'ssc-gd': { title: 'SSC GD — PET race (as in recent notifications)', rows: [['Race', '5 km in 24 minutes', '1.6 km in 8½ minutes']], points: ['Different timings apply for candidates from Ladakh region.', 'PST checks height (and chest for men) as per category and region.', 'Build up gradually: 3–4 runs a week, one long run, one interval session.', 'Standards can change — confirm in the current SSC notice.'] },
  generic: { title: 'Physical test guide', points: ['Events and qualifying standards differ by post and board — read the exact table in your notification.', 'Start training 8–12 weeks before: running (endurance + intervals), jumps, core and leg strength.', 'Practise on a proper track and time yourself every week.', 'Get measurements (height, chest, weight) checked early so there are no surprises.', 'Rest, hydration and good shoes matter as much as training.'] },
};

export const COUNSELLING: Record<'josaa' | 'mcc' | 'clat' | 'eapcet' | 'bits' | 'cuet' | 'generic', { title: string; site?: { label: string; url: string }; steps: string[] }> = {
  josaa: { title: 'JoSAA counselling', site: { label: 'josaa.nic.in', url: 'https://josaa.nic.in/' }, steps: ['Register on the JoSAA portal with your JEE details.', 'Fill choices (institute + branch) in your real order of preference — more choices is safer.', 'Lock choices before the deadline; check mock allotments and adjust.', 'After a seat is allotted: accept, pay the seat acceptance fee and upload documents.', 'Choose Freeze / Float / Slide for later rounds.', 'Report to the institute as instructed.'] },
  mcc: { title: 'NEET counselling (MCC + state)', site: { label: 'mcc.nic.in', url: 'https://mcc.nic.in/' }, steps: ['Register on MCC for All India Quota (and deemed/central universities).', 'Register separately on your state counselling portal for state quota.', 'Fill and lock choices; check fees and bond rules of each college.', 'Report to the allotted college with original documents within the deadline.', 'Track round-wise rules for upgrading or exiting.'] },
  clat: { title: 'CLAT counselling', site: { label: 'consortiumofnlus.ac.in', url: 'https://consortiumofnlus.ac.in/' }, steps: ['Register for counselling on the Consortium website and pay the fee.', 'Give NLU preferences in order.', 'On allotment, pay the confirmation fee to keep the seat (or choose to float for later rounds).', 'Complete document verification and report to the NLU.'] },
  eapcet: { title: 'EAPCET web counselling', steps: ['Pay the processing fee and book a slot for certificate verification.', 'Get certificates verified (online/at a help-line centre).', 'Exercise web options (colleges + branches) in preference order.', 'Check seat allotment, pay tuition fee and self-report online.', 'Report to the college with originals.'], site: undefined },
  bits: { title: 'BITS admission', site: { label: 'bitsadmission.com', url: 'https://www.bitsadmission.com/' }, steps: ['Apply for admission with your BITSAT score and Class 12 marks.', 'Give programme and campus preferences.', 'Seats are allotted in iterations; accept and pay fees as instructed.'] },
  cuet: { title: 'Admissions through CUET', steps: ['Register on each university’s own admission portal (e.g. DU’s CSAS).', 'Fill course/college preferences.', 'Accept allotments and pay fees within the deadline; upgrade if allowed.'] },
  generic: { title: 'Counselling', steps: ['Register on the official portal.', 'Fill preferences carefully.', 'Accept allotment, pay fees and report with documents.'] },
};

export const DOCS = ['Admit card and the printed application form', 'Photo ID (Aadhaar / PAN / Voter ID / Passport) — original + copies', 'Educational certificates and mark sheets (10th onwards)', 'Caste / EWS / PwBD certificate in the format prescribed in the notice (if applicable)', 'Date-of-birth proof', 'Recent passport-size photographs (same as uploaded)', 'NOC from employer, if working in government service', 'Self-attested photocopies of everything, in order, in one folder'];

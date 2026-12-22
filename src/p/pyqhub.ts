// Free Previous Year Papers (PYQ) & Year-on-Year Comparison hub data (compiled 13 Dec 2026).
// Cut-offs are copied from official result notices where marked "Official"; state/zone-wise figures reported by coaching sites are marked "Reported".
// Topic counts are coaching-site analyses of real papers ("Approx. Coaching Analysis"). Nothing here is invented; missing values are shown as "—".
export type Tag = 'Official' | 'Reported' | 'State-wise' | 'Zone-wise';
export interface Link { label: string; url: string; note?: string }
export interface CutRow { year: string; v: (number | string | null)[] }
export interface Cutoff { title: string; tag: Tag; cols: string[]; rows: CutRow[]; note: string; src: Link }
export interface TopicTable { title: string; unit: string; years: string[]; rows: { t: string; v: (number | null)[] }[]; note: string; src?: Link }
export interface DiffRow { year: string; level: string; good: string; note?: string }
export interface HubExam {
  key: string; examId: string; name: string; group: 'Banking' | 'SSC' | 'Railways' | 'Police' | 'UPSC' | 'Engineering & Medical';
  links: Link[]; linkNote?: string; cutoffs: Cutoff[]; topics: TopicTable[]; topicNote?: string;
  difficulty: DiffRow[]; diffNote: string; changed: string[]; strategy: string[];
}
const O = 'Official' as const;
const UPSC_QP: Link = { label: 'UPSC — Previous year question papers', url: 'https://upsc.gov.in/exam-documents/question-papers' };
const UPSC_AK: Link = { label: 'UPSC — Answer keys', url: 'https://upsc.gov.in/exam-documents/answer-keys' };
const UPSC_CO25: Link = { label: 'UPSC — CSE 2025 cut-off marks (official PDF)', url: 'https://cms.upsc.gov.in/uploads/2026/07/civil-services-examination-2025-1.pdf' };
const NTA_DL: Link = { label: 'NTA — Downloads & notices (results, keys, notices)', url: 'https://nta.ac.in/Downloads' };
const JEE: Link = { label: 'JEE Main — Official site (answer keys & notices)', url: 'https://jeemain.nta.nic.in/' };
const NEET: Link = { label: 'NEET UG — Official site (answer keys & notices)', url: 'https://neet.nta.nic.in/' };
const NEET_AR: Link = { label: 'NEET UG — Official archive', url: 'https://neet.nta.nic.in/archive/' };
const GATE_DL: Link = { label: 'GATE — Question papers & keys (IIT Guwahati)', url: 'https://gate2026.iitg.ac.in/download.html' };
const GATE_QP: Link = { label: 'GATE — Master question papers & answer keys', url: 'https://gate2026.iitg.ac.in/QPs-answer-keys.html' };
const SSC: Link = { label: 'SSC — Official site (answer keys & results)', url: 'https://ssc.gov.in/' };
const SSC_RES: Link = { label: 'SSC — Results & cut-off write-ups', url: 'https://ssc.gov.in/portal/result' };
const SSC25: Link = { label: 'SSC — CGL 2025 Tier-I result write-up (official PDF)', url: 'https://ssc.gov.in/api/attachment/uploads/masterData/Results/writeup_181225.pdf' };
const SSC24: Link = { label: 'SSC — CGL 2024 Tier-I result write-up (official PDF)', url: 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Result%20Write-up%20CGLE%202024%20Tier%20I_51224.pdf' };
const UPPRPB: Link = { label: 'UPPRPB — Official site (results & notices)', url: 'https://uppbpb.gov.in/' };
const SBI: Link = { label: 'SBI Careers — Official site (results & cut-offs)', url: 'https://bank.sbi/web/careers' };

const upscTopicSrc: Link = { label: 'GyanGram — UPSC Prelims subject-wise trend 2011–2026 (analysis)', url: 'https://gyangram.com/blog/upsc-prelims-subject-wise-trend-analysis' };
const poTopicSrc: Link = { label: 'PracticeMock — IBPS PO Prelims topic-wise weightage (analysis)', url: 'https://www.practicemock.com/blog/ibps-po-prelims-exam-analysis-trend/' };
const cglTopicSrc: Link = { label: 'CGL Compass — SSC CGL topic-wise weightage 2021–2025 (analysis)', url: 'https://cglcompass.in/ssc-cgl-topic-wise-weightage' };
const gateTopicSrc: Link = { label: 'Lemyte — GATE CS subject-wise marks 2021–2026 (analysis)', url: 'https://lemyte.com/gate/blog/gate-cs-weightage' };
const jeeTopicSrc: Link = { label: 'Shiwam’s Classes — JEE Main chapter-wise data 2019–2026 (analysis)', url: 'https://shiwamsclass.com/jee/main-chapter-wise-weightage-data/' };
const neetTopicSrc: Link = { label: 'NEET Master Academy — NEET chapter-wise weightage 2019–2026 (analysis)', url: 'https://www.neetmaster.academy/neet-chapter-wise-weightage' };

export const HUB_EXAMS: HubExam[] = [
{
  key: 'ibps-rrb-clerk', examId: 'ibps-rrb-clerk-pre', name: 'IBPS RRB Clerk (Office Assistant)', group: 'Banking',
  links: [], linkNote: 'IBPS does not publish past question papers officially. Use the free year-pattern mocks below, which copy each year’s sections, timing and marking with our own fresh questions. The official IBPS site (ibps.in) carries results and cut-off score cards.',
  cutoffs: [{ title: 'Prelims cut-off — Telangana (General/UR, out of 80)', tag: 'State-wise', cols: ['General/UR'], rows: [{ year: '2021', v: [69] }, { year: '2022', v: [61.5] }, { year: '2023', v: [61] }, { year: '2024', v: [64.5] }, { year: '2025', v: [61.75] }], note: 'IBPS RRB cut-offs are released state-wise. Figures are as reproduced by coaching sites from the official score cards; the official PDF is the final word. Other states differ a lot (2025 General ranged roughly 58–78).', src: { label: 'Vidya365 — IBPS RRB Clerk state-wise cut-offs', url: 'https://updates.vidya365.in/ibps-rrb-clerk-cut-off/' } }],
  topics: [], topicNote: 'No reliable year-by-year topic count was available for RRB Clerk, so only the difficulty trend is shown. In general, puzzles & seating take the largest share of Reasoning, and DI, simplification and arithmetic dominate Numerical Ability.',
  difficulty: [
    { year: '2025', level: 'Easy', good: '62–70 / 80', note: 'Reasoning 32–36, Numerical 30–34 (one shift)' },
  ], diffNote: 'Reported candidate feedback for one 2025 shift; earlier years were not compiled.',
  changed: ['Prelims stays at 80 questions in 45 minutes (Reasoning 40, Numerical Ability 40) with sectional timing.', 'Cut-offs in Telangana have stayed in the low-60s since 2022, so accuracy matters more than raw attempts.'],
  strategy: ['Target 65+ out of 80 with very few negatives.', 'Practise puzzles, simplification/approximation, number series and small DI sets daily under sectional timers.'],
},
{
  key: 'ibps-po', examId: 'ibps-po-pre', name: 'IBPS PO Prelims', group: 'Banking',
  links: [], linkNote: 'IBPS does not publish past question papers officially. Practise with the free year-pattern mocks below.',
  cutoffs: [{ title: 'Prelims cut-off (all-India, out of 100)', tag: O, cols: ['General/UR', 'EWS', 'OBC', 'SC', 'ST'], rows: [{ year: '2023', v: [54.25, 54.25, 54.25, 49.5, 43] }, { year: '2024', v: [48.5, 48.5, 48.5, 48, 41] }, { year: '2025', v: [49.21, 49.21, 49.21, 45.96, 40.96] }, { year: '2026', v: [49.68, 49.68, 49.68, 46.93, 40.72] }], note: 'Overall cut-off for shortlisting to Mains. Reproduced from IBPS score-card publications by coaching sites; decimals may differ by ±0.25.', src: { label: 'ExamShortcut — IBPS PO cut-offs', url: 'https://examshortcut.in/exams/ibps-po/cutoffs/' } }],
  topics: [{ title: 'Topic mix — Prelims (questions)', unit: 'questions', years: ['2021', '2022', '2023', '2024'], rows: [
    { t: 'Reasoning: Puzzles & Seating', v: [20, 20, 20, 21] }, { t: 'Reasoning: Inequality', v: [3, 3, 4, 4] }, { t: 'Reasoning: Syllogism', v: [4, 5, 4, 4] }, { t: 'Reasoning: Blood Relation / Direction', v: [5, 4.5, 5, 4.5] },
    { t: 'Quant: Data Interpretation', v: [10, 10, 10, 11] }, { t: 'Quant: Simplification / Approximation', v: [10, 10, 10, 9] }, { t: 'Quant: Number Series', v: [5, 5, 5, 5] }, { t: 'Quant: Arithmetic Word Problems', v: [10, 10, 10, 11] },
    { t: 'English: Reading Comprehension', v: [9, 9, 9, 9] }], note: 'Ranges such as 20–22 or 8–10 are shown as midpoints (21, 9).', src: poTopicSrc }],
  difficulty: [
    { year: '2021', level: 'Moderate', good: '60–68 / 100' }, { year: '2022', level: 'Moderate to Difficult', good: '56–64 / 100' }, { year: '2023', level: 'Moderate', good: '61–70 / 100' }, { year: '2024', level: 'Moderate to Difficult', good: '60–66 / 100' }, { year: '2026', level: 'Easy to Moderate (most shifts)', good: '63–71 / 100' },
  ], diffNote: 'Coaching-site analyses of candidate feedback; shift-wise variation is large. 2025 not compiled.',
  changed: ['General cut-off eased from 54.25 (2023) to around 48–50 (2024–2026).', 'Puzzles & seating remain about 20 of the Reasoning questions; DI and arithmetic each carry about 10–12 in Quant.', 'New DI styles (coded, caselet, double charts) appeared from 2022.'],
  strategy: ['Master 3–4 puzzle types and quick DI calculation; attempt Reasoning first.', 'Keep sectional cut-offs in mind and aim for 65+ overall.'],
},
{
  key: 'sbi-clerk', examId: 'sbi-clerk-pre', name: 'SBI Clerk (Junior Associate) Prelims', group: 'Banking',
  links: [], linkNote: 'SBI does not publish past question papers. SBI Careers publishes results and state-wise cut-offs.',
  cutoffs: [{ title: 'Prelims cut-off — Telangana (out of 100)', tag: 'State-wise', cols: ['General', 'EWS', 'OBC', 'SC', 'ST'], rows: [{ year: '2021', v: [73.75, null, null, null, null] }, { year: '2022', v: [69, null, null, null, null] }, { year: '2023', v: [42.5, null, null, null, null] }, { year: '2024', v: [60, 60, 60, 60, 60] }, { year: '2025', v: [52.5, 52.5, 52.5, 52.5, 52.5] }], note: 'SBI Clerk cut-offs are state-wise and swing widely year to year (Telangana General: 73.75 in 2021 → 42.5 in 2023). Reported by coaching sites from SBI score cards.', src: { label: 'PrepZen — SBI Clerk Telangana cut-off', url: 'https://prepzen.in/cut-off/sbi-clerk/telangana/' } }],
  topics: [], topicNote: 'No reliable year-by-year topic count was available for SBI Clerk; see the difficulty trend.',
  difficulty: [{ year: '2025', level: 'Easy to Moderate', good: 'Varies by shift', note: 'English was the most comfortable section; DI and puzzles cost time.' }], diffNote: 'Reported candidate feedback for 2025 shifts.',
  changed: ['Cut-offs fell from the 70s (2021) to the 50s–60s (2024–25) in Telangana.', 'Pattern: English 30, Numerical Ability 35, Reasoning 35 in 60 minutes with sectional timing.'],
  strategy: ['Build speed in simplification, series and small DI sets.', 'Do not chase a fixed cut-off; target accuracy above 85%.'],
},
{
  key: 'ssc-cgl', examId: 'ssc-cgl-t1', name: 'SSC CGL Tier-I', group: 'SSC',
  links: [SSC, SSC_RES, SSC25, SSC24], linkNote: 'SSC publishes answer keys and result write-ups, not question-paper archives. SSC also restricts publishing memory-based analyses.',
  cutoffs: [{ title: 'Tier-I cut-off for Tier-II shortlist (normalised, out of 200)', tag: O, cols: ['UR', 'EWS', 'OBC', 'SC', 'ST'], rows: [{ year: '2024', v: [152.97, 141.82, 146.23, 126.42, 111.86] }, { year: '2025', v: [136.40, 127.42, 130.37, 115.03, 106.39] }], note: 'List-3 (all posts other than JSO and Statistical Investigator Gr-II), after SSC corrigenda. Minimum qualifying marks: UR 30%, OBC/EWS 25%, others 20%.', src: SSC25 }],
  topics: [
    { title: 'Quantitative Aptitude — topic mix', unit: 'avg questions per 25-question section', years: ['2021', '2022', '2023', '2024', '2025'], rows: [
      { t: 'Geometry', v: [3.76, 2.89, 2.15, 3.08, 3.83] }, { t: 'Mensuration', v: [1.33, 2, 1.81, 1.69, 4.33] }, { t: 'Trigonometry', v: [2, 3.13, 2.69, 2.69, 1.5] }, { t: 'Data Interpretation', v: [3.95, 3.97, 1.88, 3.92, 0.21] }, { t: 'Algebra', v: [1.86, 2.82, 2.65, 2.64, 1.38] }, { t: 'Profit & Loss', v: [1.81, 1.97, 1.92, 1.81, 2.08] }, { t: 'Simplification', v: [1.1, 0.45, 1.77, 1.25, 2.21] }, { t: 'Ratio & Proportion', v: [1, 1.24, 1, 1.25, 2.17] }, { t: 'Simple & Compound Interest', v: [1, 0.97, 0.96, 1.03, 1.62] }], note: 'Averages across recalled shifts; treat ±1 as noise.', src: cglTopicSrc },
    { title: 'Reasoning — topic mix', unit: 'avg questions per 25-question section', years: ['2021', '2022', '2023', '2024', '2025'], rows: [
      { t: 'Series', v: [5, 5, 5.27, 5.42, 5.21] }, { t: 'Mathematical Operations', v: [2.05, 1.55, 2.08, 1.92, 5.04] }, { t: 'Analogy', v: [2.05, 4.87, 6.08, 4.47, 1.5] }, { t: 'Classification', v: [1, 2, 0.92, 2.03, 3.58] }, { t: 'Coding-Decoding', v: [2.67, 2, 1.92, 2.14, 2.33] }, { t: 'Syllogism', v: [1, 1.95, 0.96, 1.08, 3.08] }, { t: 'Blood Relations', v: [0.9, 2, 1.04, 1, 2.42] }, { t: 'Missing Number', v: [2.57, 1.71, 1, 1.39, 0.08] }], note: 'Series is the steadiest topic (~5 per shift).', src: cglTopicSrc }],
  difficulty: [{ year: '2024', level: 'Quant Easy–Moderate · Reasoning Easy', good: 'Varies by shift' }], diffNote: 'Reported shift feedback; SSC limits publication of analyses.',
  changed: ['UR Tier-I cut-off dropped from about 152.97 (2024) to 136.40 (2025).', 'In 2025, Mensuration jumped to ~4.3 questions and DI nearly disappeared (~0.2) in Quant; in Reasoning, Mathematical Operations rose to ~5 and Analogy fell to ~1.5.'],
  strategy: ['Cover geometry, mensuration, trigonometry and arithmetic thoroughly; keep DI revision light but ready.', 'Practise series, mathematical operations, classification, syllogism and blood relations.'],
},
{
  key: 'rrb-ntpc', examId: 'rrb-ntpc-cbt1', name: 'RRB NTPC CBT-1 (Graduate)', group: 'Railways',
  links: [], linkNote: 'RRB zonal sites publish notices, results and cut-offs; they did not respond to automated checks from our server, so open them directly from your browser. Use the free year-pattern mocks below.',
  cutoffs: [{ title: 'CBT-1 cut-off — RRB Secunderabad, General/UR (out of 100, lowest graduate post)', tag: 'Zone-wise', cols: ['General/UR'], rows: [{ year: 'CEN 01/2019 (CBT-1 in 2021–22)', v: [68.26] }, { year: 'CEN 05/2024', v: [70.4] }, { year: 'CEN 06/2025', v: [78.66] }], note: 'Lowest post/level normalised score that shortlisted for CBT-2 in the Secunderabad zone; higher posts have higher cut-offs. Each RRB zone publishes its own table.', src: { label: 'MockTestZone — RRB NTPC CBT-1 zone cut-offs (from official RRB PDFs)', url: 'https://www.mocktestzone.in/rrb-ntpc-cutoff' } }],
  topics: [], topicNote: 'No reliable year-by-year topic count was available for NTPC. The paper is Mathematics 30, General Intelligence & Reasoning 30, General Awareness 40.',
  difficulty: [{ year: '2025', level: 'Easy to Moderate / Moderate (shift-wise)', good: 'Varies by shift', note: 'General Awareness was reported moderate to difficult in some shifts.' }], diffNote: 'Reported candidate feedback for the June 2025 CBT-1.',
  changed: ['Secunderabad General cut-off rose from ~68–70 to ~78.7 in CEN 06/2025.', 'Cut-offs differ a lot between zones and posts.'],
  strategy: ['General Awareness (40 Qs) decides the score: current affairs, static GK and science.', 'Aim well above your zone’s previous cut-off.'],
},
{
  key: 'up-police', examId: 'up-police-constable', name: 'UP Police Constable (UPPRPB)', group: 'Police',
  links: [UPPRPB], linkNote: 'UPPRPB publishes results and notices on its site.',
  cutoffs: [{ title: 'Final selection cut-off — 2024 recruitment (out of 300)', tag: O, cols: ['General/UR', 'EWS', 'OBC', 'SC', 'ST'], rows: [{ year: '2024 exam (result 2025)', v: [225.76, 209.26, 216.59, 196.18, 170.03] }], note: 'Written exam of 150 questions, 300 marks; about 60,244 posts. Only one cycle is shown because earlier cycles were not verified.', src: { label: 'NDTV — UP Police Constable final result & cut-off', url: 'https://www.ndtv.com/education/up-police-constable-final-result-out-check-cut-off-here-7915130' } }],
  topics: [], topicNote: 'No reliable topic-level count was available. Sections: General Hindi, General Knowledge, Numerical & Mental Ability, Mental Aptitude/IQ & Reasoning.',
  difficulty: [{ year: '2024', level: 'Easy to Moderate (early days)', good: 'Varies by shift' }], diffNote: 'Reported candidate feedback from the August 2024 exam.',
  changed: ['The February 2024 exam was cancelled over paper leaks and re-held in August 2024.', 'General cut-off was about 225.8/300 (≈75%).'],
  strategy: ['Hindi grammar and GK carry heavy weight; revise state GK and current affairs.', 'Target 240+/300 to be safe, and clear the physical tests.'],
},
{
  key: 'upsc-cse', examId: 'upsc-cse-gs1', name: 'UPSC CSE Prelims — GS Paper I', group: 'UPSC',
  links: [UPSC_QP, UPSC_AK, UPSC_CO25],
  cutoffs: [{ title: 'Prelims cut-off (GS Paper I, out of 200)', tag: O, cols: ['General', 'EWS', 'OBC', 'SC', 'ST'], rows: [{ year: '2022', v: [88.22, null, null, null, null] }, { year: '2023', v: [75.41, 68.02, 74.75, 59.25, 47.82] }, { year: '2024', v: [87.98, 85.92, 87.28, 79.03, 74.23] }, { year: '2025', v: [92.66, 89.34, 92.00, 84.00, 82.66] }], note: 'CSAT (Paper II) is qualifying at 33%. 2022 category-wise figures were not compiled. The 2026 result is out but its official cut-off was not verified.', src: { label: 'UPSC — CSE 2025 cut-off PDF', url: UPSC_CO25.url } }],
  topics: [{ title: 'Subject-wise questions (GS Paper I, 100 Qs)', unit: 'questions', years: ['2022', '2023', '2024', '2025', '2026'], rows: [
    { t: 'Indian Economy', v: [19, 19, 12, 22, 17] }, { t: 'Environment', v: [18, 15, 15, 13, 9] }, { t: 'Indian Polity', v: [10, 13, 17, 14, 7] }, { t: 'Science & Technology', v: [13, 11, 12, 13, 17] }, { t: 'Modern India', v: [4, 3, 4, 8, 5] }, { t: 'Art & Culture', v: [4, 6, 5, 5, 10] }, { t: 'International Relations', v: [9, 8, 6, 6, 11] }, { t: 'Indian Geography', v: [6, 5, 2, 1, 5] }, { t: 'Ancient India', v: [3, 4, 2, 4, 8] }, { t: 'Physical Geography', v: [1, 3, 8, 8, 0] }, { t: 'World Geography', v: [5, 5, 8, 3, 3] }, { t: 'Medieval India', v: [5, 2, 0, 2, 0] }], note: 'Subject tagging differs between analysts; treat as approximate.', src: upscTopicSrc }],
  difficulty: [{ year: '2023', level: 'Unusually difficult', good: 'Low cut-off (75.41 General)' }, { year: '2024', level: 'Moderate', good: '—' }, { year: '2025', level: 'Moderate', good: '—' }, { year: '2026', level: 'Tough (GS-I); CSAT moderate to challenging', good: '—' }], diffNote: 'Coaching analyses.',
  changed: ['In 2026, Science & Technology (17) and International Relations (11) hit 16-year highs, while Polity (7) and Environment (9) dropped.', 'Economy stayed the biggest subject (17 in 2026).', 'General cut-off recovered from 75.41 (2023) to 92.66 (2025).'],
  strategy: ['Do not drop Polity or Environment — they can rebound.', 'Give extra time to Science & Tech, IR and Art & Culture, and keep CSAT practice regular.'],
},
{
  key: 'neet-ug', examId: 'neet-ug', name: 'NEET UG', group: 'Engineering & Medical',
  links: [NEET, NEET_AR, NTA_DL],
  cutoffs: [{ title: 'Qualifying marks (minimum of the range, out of 720)', tag: O, cols: ['UR/EWS (50th percentile)', 'OBC/SC/ST (40th percentile)'], rows: [{ year: '2022', v: [117, 93] }, { year: '2023', v: [137, 107] }, { year: '2024 (revised)', v: [162, 127] }, { year: '2025', v: [144, 113] }, { year: '2026 (re-exam, 21 Jun)', v: [213, 177] }], note: 'Qualifying is a percentile rule; the marks move with paper difficulty. The 3 May 2026 exam was cancelled over an alleged paper leak and re-held on 21 June 2026. Qualifying ≠ admission.', src: { label: 'NEETCore — NEET cutoff 2019–2026 (from NTA releases)', url: 'https://neetcore.com/neet-2027/cutoff' } }],
  topics: [
    { title: 'Physics — most-asked chapters', unit: 'questions in the paper', years: ['2023', '2024', '2025', '2026 (Re-NEET)'], rows: [{ t: 'Current Electricity', v: [4, 4, 4, 1] }, { t: 'Electrostatic Potential & Capacitance', v: [3, 4, 1, 4] }, { t: 'Moving Charges & Magnetism', v: [3, 1, 2, 2] }, { t: 'Semiconductor Electronics', v: [2, 3, 2, 2] }, { t: 'Units & Measurements', v: [2, 3, 3, 3] }, { t: 'Rotational Motion', v: [2, 2, 3, 3] }], note: 'Most-asked chapters since 2019.', src: neetTopicSrc },
    { title: 'Chemistry — most-asked chapters', unit: 'questions in the paper', years: ['2023', '2024', '2025', '2026 (Re-NEET)'], rows: [{ t: 'Organic Chemistry: Some Basic Principles', v: [2, 3, 5, 3] }, { t: 'Chemical Bonding & Molecular Structure', v: [2, 4, 4, 2] }, { t: 'Coordination Compounds', v: [2, 4, 3, 6] }, { t: 'Chemical Kinetics', v: [2, 3, 4, 2] }, { t: 'Aldehydes, Ketones & Carboxylic Acids', v: [3, 2, 2, 3] }, { t: 'd- and f-Block Elements', v: [2, 3, 2, 3] }], note: 'Most-asked chapters since 2019.', src: neetTopicSrc },
    { title: 'Biology (Botany) — most-asked chapters', unit: 'questions in the paper', years: ['2023', '2024', '2025', '2026 (Re-NEET)'], rows: [{ t: 'Molecular Basis of Inheritance', v: [8, 6, 8, 2] }, { t: 'Biotechnology: Principles & Processes', v: [5, 5, 7, 4] }, { t: 'Principles of Inheritance & Variation', v: [5, 5, 3, 2] }, { t: 'Biomolecules', v: [4, 6, 4, 2] }, { t: 'Cell: The Unit of Life', v: [2, 4, 4, 7] }], note: 'Most-asked chapters since 2019.', src: neetTopicSrc }],
  difficulty: [{ year: '2023', level: 'Moderate', good: '—' }, { year: '2024', level: 'Moderate–Hard', good: '—' }], diffNote: 'Coaching analyses; other years not compiled.',
  changed: ['Qualifying marks for UR/EWS rose from 117 (2022) to 213 in the 2026 re-exam, showing a tougher scoring curve is not guaranteed — it reflects an easier paper.', 'Cell: The Unit of Life rose to 7 questions in the 2026 re-exam.'],
  strategy: ['Biology decides rank: master genetics, biotechnology, cell biology and human physiology.', 'Practise full 180-question papers for stamina.'],
},
{
  key: 'jee-main', examId: 'jee-main', name: 'JEE Main (Paper 1)', group: 'Engineering & Medical',
  links: [JEE, NTA_DL],
  cutoffs: [{ title: 'Qualifying percentile for JEE Advanced eligibility', tag: O, cols: ['General/UR', 'EWS', 'OBC-NCL', 'SC', 'ST'], rows: [{ year: '2022', v: [88.41, 63.11, 67.01, 43.08, 26.78] }, { year: '2023', v: [90.78, 75.62, 73.61, 51.98, 37.23] }, { year: '2024', v: [93.24, 81.33, 79.68, 60.09, 46.70] }, { year: '2025', v: [93.10, 80.38, 79.43, 61.15, 47.90] }, { year: '2026', v: [93.41, 82.42, 80.92, 63.92, 52.02] }], note: 'From NTA result notices (rounded to 2 decimals). NIT/IIIT admission needs much higher percentiles.', src: { label: 'PrepWiser — JEE Main percentile cut-offs 2019–2026 (from NTA notices)', url: 'https://prepwiser.in/jee-main/percentile-cutoff/' } }],
  topics: [{ title: 'Mathematics — top chapters', unit: 'questions per paper (avg across shifts)', years: ['2023', '2024', '2025', '2026'], rows: [{ t: 'Integrals', v: [2, 2.5, 1.5, 1.9] }, { t: 'Conic Sections', v: [1.7, 1.6, 2.3, 2.1] }, { t: 'Three Dimensional Geometry', v: [3, 2.1, 1.8, 1.7] }, { t: 'Sequences and Series', v: [1.7, 1.8, 1.5, 1.7] }, { t: 'Relations and Functions', v: [1.9, 1.7, 1.6, 1.5] }, { t: 'Vector Algebra', v: [2, 1.8, 1.2, 1.2] }, { t: 'Differential Equations', v: [1, 1.9, 1.2, 1.1] }], note: 'Each shift has 25 Maths questions. Shift counts differ by year, so values are per paper.', src: jeeTopicSrc }],
  difficulty: [{ year: '2025 (Jan)', level: 'Moderate to Difficult', good: '—' }, { year: '2026 (Session 1)', level: 'Moderate', good: '—', note: 'Lengthy Mathematics drove difficulty' }], diffNote: 'Coaching analyses.',
  changed: ['General qualifying percentile has stayed around 93.1–93.4 since 2024 (88.4 in 2022).', 'Integrals, conics and 3D geometry remain the top Maths chapters.'],
  strategy: ['Prioritise the high-frequency chapters but do not skip low-weight ones.', 'Practise numerical-value questions, which carry no negative marking in the real exam.'],
},
{
  key: 'gate-cs', examId: 'gate-cs', name: 'GATE CS (Computer Science & IT)', group: 'Engineering & Medical',
  links: [GATE_DL, GATE_QP, { label: 'GATE 2026 — Cut-off marks (official)', url: 'https://gate2026.iitg.ac.in/cut-off.html' }],
  cutoffs: [{ title: 'Qualifying marks (out of 100)', tag: O, cols: ['General', 'OBC-NCL/EWS', 'SC/ST/PwD'], rows: [{ year: '2023', v: [32.5, 29.2, 21.6] }, { year: '2024', v: [27.6, 24.8, 18.4] }, { year: '2025', v: [29.2, 26.2, 19.4] }, { year: '2026', v: [30, 27, 20] }], note: 'Qualifying only makes the scorecard valid; M.Tech admission needs far higher scores.', src: { label: 'GATE 2026 cut-off page (IIT Guwahati)', url: 'https://gate2026.iitg.ac.in/cut-off.html' } }],
  topics: [{ title: 'Marks by subject (100-mark paper; years with two sessions are averaged)', unit: 'marks', years: ['2023', '2024', '2025', '2026'], rows: [
    { t: 'General Aptitude', v: [15, 15, 15, 15] }, { t: 'Engineering Mathematics (total)', v: [16, 15, 13.5, 13] }, { t: 'Discrete Mathematics', v: [11, 8, 4.5, 4.5] }, { t: 'Computer Organization & Architecture', v: [9, 10, 10.5, 9.5] }, { t: 'Programming & Data Structures', v: [9, 8, 11.5, 11] }, { t: 'Operating System', v: [10, 8, 7.5, 8.5] }, { t: 'Computer Networks', v: [8, 9, 6, 8.5] }, { t: 'Algorithms', v: [6, 6, 8, 10] }, { t: 'Theory of Computation', v: [9, 7, 7.5, 6] }, { t: 'Databases', v: [5, 8, 8, 6] }, { t: 'Compiler Design', v: [7, 8, 6, 5.5] }, { t: 'Digital Logic', v: [6, 6, 6.5, 7] }], note: 'Core subjects each average 6–10 marks; single papers swing a lot.', src: gateTopicSrc }],
  difficulty: [{ year: '2023', level: 'Qualifying 32.5 (General)', good: '—' }, { year: '2026', level: 'Qualifying 30 (General)', good: '—', note: 'Only 295 CS candidates scored 70+ marks' }], diffNote: 'Qualifying marks reflect paper difficulty indirectly.',
  changed: ['Discrete Mathematics fell from 11 marks (2023) to about 4.5 (2025–26).', 'Algorithms rose to 10 marks in both 2026 sessions; Programming & Data Structures stayed high (~11).'],
  strategy: ['Secure General Aptitude (15 marks) and Engineering Mathematics.', 'Focus on PDS, COA, OS, CN and Algorithms; practise MSQ/NAT question types.'],
},
{
  key: 'ap-police-constable', examId: 'ap-police-constable-pre', name: 'AP Police Constable (APSLPRB)', group: 'Police',
  links: [{ label: 'SLPRB Andhra Pradesh — Official site (notifications, results & keys)', url: 'https://slprb.ap.gov.in/' }, { label: 'SLPRB AP — SCT Police Constable notification 2026 (pattern & syllabus, PDF)', url: 'https://slprb.ap.gov.in/2026_PDFS/SLPRB_AP_PC_Notification_2026.pdf' }],
  linkNote: 'SLPRB AP publishes notifications, hall tickets, results and keys on its site.',
  cutoffs: [{ title: 'Final written exam cut-off — 2022 recruitment cycle, SCT PC (Civil), unit-wise range (out of 200)', tag: 'Reported', cols: ['OC', 'OC Women', 'BC-A', 'BC-B', 'BC-D', 'SC', 'ST'], rows: [{ year: '2022 cycle (revised cut-off 2025)', v: ['138–155', '134–141', '120–149', '110–144', '123–154', 'about 117–138', 'about 112–121'] }], note: 'Ranges across district units as compiled by Pareeksha from the SLPRB "Revised CutOff - Civil" document (08-08-2025) for the Rc.161/2022 cycle. The 2026 notification sets minimum qualifying marks of 40% for OC (incl. EWS), 35% for BC and 30% for SC/ST; qualifying marks and selection cut-offs are different things.', src: { label: 'Pareeksha — AP Police Constable previous papers & cut-off trend', url: 'https://pareeksha.in/blog/ap-constable-previous-papers-cutoff-trend' } }],
  topics: [{ title: 'Section-wise question counts in previous AP Constable papers (out of 200)', unit: 'questions', years: ['2016 Pre', '2018 Pre', '2018 Mains', 'Booklet A', '2025 Mains'], rows: [
    { t: 'English', v: [30, 30, 30, 30, 30] }, { t: 'Arithmetic', v: [20, 27, 25, 20, 24] }, { t: 'Reasoning / Mental Ability', v: [25, 18, 20, 25, 21] }, { t: 'General Science', v: [32, 30, 30, 30, 31] },
    { t: 'History (Indian, Culture, National Movement)', v: [27, 35, 31, 34, 35] }, { t: 'Geography', v: [12, 12, 13, 10, 10] }, { t: 'Polity', v: [14, 13, 17, 15, 15] }, { t: 'Economy', v: [9, 9, 9, 10, 9] }, { t: 'Current Affairs', v: [4, 25, 25, 25, 24] }, { t: 'Other / Static GK', v: [27, 1, 0, 1, 1] },
  ], note: 'Approx. Coaching Analysis: counts from digitised previous papers compiled by Pareeksha. The 2026 notification lists seven syllabus headings but does not fix how many questions each carries.' }],
  difficulty: [], diffNote: 'No reliable difficulty rating was found for recent AP Constable papers.',
  changed: ['2026 notification (Rc.No.91/SLPRB/Rect.2/2026, 16-09-2026): SCT PC (Civil) 542, SCT PC (AR) 285, Firemen 158, Warder (Men) 150, Warder (Women) 21 — 1,156 provisional vacancies.', 'Prelims and final written exam: one paper, 200 questions, 200 marks, 3 hours, OMR; questions in English, Telugu and Urdu (English section always in English).', 'No negative-marking clause in the 2026 notification.', 'The Preliminary Written Test for police constable was rescheduled to 28 February 2027 (reported by The Hindu, 21 Dec 2026).'],
  strategy: ['English is a steady 30 questions — do not skip it, even if you write in Telugu.', 'History and General Science together carry about 60 questions; revise them well.', 'With no negative marking, attempt every question.', 'For PC Civil, final selection depends on the final written exam marks, so aim well above the qualifying 40%.'],
},
];
export const hubExamByKey = (k: string) => HUB_EXAMS.find((e) => e.key === k);

import { todayKey, loadSummaries } from './store';
import { loadQotd } from './qotd';

export interface StudyPlan {
  examId: string;
  examName: string;
  targetDate: string; // YYYY-MM-DD
  dailyTarget: number; // questions per day
  updatedAt: number;
}

export interface ExamDatePreset {
  id: string;
  name: string;
  defaultDate: string; // YYYY-MM-DD, or '' when no official date is announced
  sprintId: string;
  note: string;
}

export const EXAM_PRESETS: ExamDatePreset[] = [
  // defaultDate is filled only when the exam body has officially announced the date.
  // Leave it blank otherwise: the student is asked to pick their own target date.
  { id: 'ap-police-constable-pre', name: 'AP Police Constable (APSLPRB)', defaultDate: '2027-02-28', sprintId: 'apgk', note: 'Prelims: 28 Feb 2027' },
  { id: 'ibps-po-pre', name: 'IBPS PO Prelims', defaultDate: '', sprintId: 'quant', note: 'Banking CBT' },
  { id: 'ssc-cgl-t1', name: 'SSC CGL Tier 1', defaultDate: '', sprintId: 'reasoning', note: 'TCS iON CBT' },
  { id: 'rrb-ntpc-cbt1', name: 'RRB NTPC CBT 1', defaultDate: '', sprintId: 'ga', note: 'Railways CBT' },
  // UPSC annual calendar 2027: Civil Services (Preliminary) Examination on 23.05.2027.
  { id: 'upsc-cse-pre', name: 'UPSC CSE Prelims', defaultDate: '2027-05-23', sprintId: 'ga', note: 'Prelims: 23 May 2027' },
  { id: 'gate-cs', name: 'GATE 2027', defaultDate: '', sprintId: 'quant', note: 'GATE CBT' },
  // NTA NEET (UG) page lists "First Sunday of May 2027" as the examination day = 2 May 2027.
  { id: 'neet-ug', name: 'NEET UG 2027', defaultDate: '2027-05-02', sprintId: 'ga', note: 'NTA: first Sunday of May 2027' },
];

export const DAILY_TARGETS = [15, 30, 50, 100];

const KEY = 'lp.studyplan.v1';

export function loadStudyPlan(): StudyPlan | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (p && typeof p.examName === 'string' && typeof p.targetDate === 'string') {
      return {
        examId: p.examId || 'ap-police-constable-pre',
        examName: p.examName,
        targetDate: p.targetDate,
        dailyTarget: Number(p.dailyTarget) > 0 ? Number(p.dailyTarget) : 30,
        updatedAt: Number(p.updatedAt) || Date.now(),
      };
    }
  } catch { /* ignore */ }
  return null;
}

export function saveStudyPlan(plan: Omit<StudyPlan, 'updatedAt'>): StudyPlan {
  const full: StudyPlan = { ...plan, updatedAt: Date.now() };
  try {
    localStorage.setItem(KEY, JSON.stringify(full));
  } catch { /* ignore */ }
  return full;
}

export function daysUntil(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return 0;
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function solvedQuestionsToday(uid?: string): number {
  const tk = todayKey();
  const qotd = loadQotd().byDate[tk]?.length || 0;
  if (!uid) return qotd;
  const mockQs = loadSummaries(uid)
    .filter((s) => s.dateKey === tk)
    .reduce((a, s) => a + (s.attempted || 0), 0);
  return mockQs + qotd;
}

export function presetFor(examId: string): ExamDatePreset | undefined {
  return EXAM_PRESETS.find((e) => e.id === examId);
}

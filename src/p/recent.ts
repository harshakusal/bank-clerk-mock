import { loadSummaries } from './store';
import { loadStudyPlan } from './studyPlan';

export interface RecentActivity {
  kind: 'inprogress' | 'completed' | 'visited' | 'plan';
  title: string;
  subtitle: string;
  hash: string;
  cta: string;
  timestamp: number;
}

interface VisitedItem {
  title: string;
  hash: string;
  subtitle: string;
  at: number;
}

const KEY = 'lp.recent.v1';

export function recordVisit(title: string, hash: string, subtitle = 'Recently opened'): void {
  try {
    const item: VisitedItem = { title, hash, subtitle, at: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(item));
  } catch { /* ignore */ }
}

function readInProgress(uid: string): { paper: { title: string; questions: unknown[]; examId?: string }; answers: (number | null)[]; savedAt: number } | null {
  try {
    const raw = localStorage.getItem(`lp.u.${uid}.inprogress`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.paper?.title && Array.isArray(parsed.answers)) return parsed;
  } catch { /* ignore */ }
  return null;
}

function findAnyUserId(): string | null {
  try {
    const sess = JSON.parse(localStorage.getItem('lp.session') || 'null');
    if (sess?.id) return sess.id;
    const users = JSON.parse(localStorage.getItem('lp.users') || '[]');
    if (Array.isArray(users) && users[0]?.id) return users[0].id;
  } catch { /* ignore */ }
  return null;
}

export function getContinueItem(explicitUid?: string): RecentActivity | null {
  const uid = explicitUid || findAnyUserId();

  // 1. Unfinished mock test takes top priority
  if (uid) {
    const inprog = readInProgress(uid);
    if (inprog) {
      const answered = inprog.answers.filter((a) => a != null).length;
      const total = inprog.paper.questions.length;
      return {
        kind: 'inprogress',
        title: inprog.paper.title,
        subtitle: `Unfinished mock · ${answered} of ${total} answered`,
        hash: '#/home',
        cta: 'Resume test',
        timestamp: inprog.savedAt || Date.now(),
      };
    }

    // 2. Most recent completed mock
    const sums = loadSummaries(uid);
    if (sums.length > 0) {
      const last = sums[sums.length - 1];
      return {
        kind: 'completed',
        title: last.title,
        subtitle: `Last mock · ${Math.round(last.accuracy)}% accuracy · ${last.attempted} Qs`,
        hash: '#/report/' + last.id,
        cta: 'Review report',
        timestamp: typeof last.at === 'number' ? last.at : Date.parse(String(last.at)) || Date.now(),
      };
    }
  }

  // 3. Recently visited exam or quick quiz
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const v: VisitedItem = JSON.parse(raw);
      if (v?.title && v?.hash) {
        return {
          kind: 'visited',
          title: v.title,
          subtitle: v.subtitle || 'Recently opened',
          hash: v.hash,
          cta: 'Continue',
          timestamp: v.at || Date.now(),
        };
      }
    }
  } catch { /* ignore */ }

  // 4. Saved personal study plan
  const plan = loadStudyPlan();
  if (plan) {
    return {
      kind: 'plan',
      title: plan.examName,
      subtitle: `Your target exam · ${plan.dailyTarget} Qs/day goal`,
      hash: '#/exam/' + plan.examId,
      cta: 'Start mock',
      timestamp: plan.updatedAt,
    };
  }

  return null;
}

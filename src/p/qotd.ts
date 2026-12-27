import { hashStr, mulberry32 } from './core';
import { todayKey } from './store';
import { CUR_AP_POLICE } from './bank/cur-ap-police';
import { CUR_GK } from './bank/cur-gk';
import { teluguOf } from './bank/ap-police-te';

export interface DailyQuestion {
  id: string;
  topic: string;
  sub: string;
  examHint: string;
  q: string;
  opts: string[];
  answer: number;
  exp: string;
  telugu: { q: string; opts: string[] } | null;
  sprintId: string;
}

export interface QotdRecord {
  /** dateKey -> array of { id, picked, correct } */
  byDate: Record<string, { id: string; picked: number; correct: boolean }[]>;
}

const KEY = 'lp.qotd.v1';

interface RawPoolItem {
  topic: string;
  sub: string;
  examHint: string;
  sprintId: string;
  q: string;
  opts: string[];
  exp: string;
}

let cachedPool: RawPoolItem[] | null = null;

function getPool(): RawPoolItem[] {
  if (cachedPool) return cachedPool;
  const out: RawPoolItem[] = [];
  for (const set of CUR_AP_POLICE) {
    for (const [q, opts, exp] of set.items) {
      if (opts.length === 4) {
        out.push({
          topic: set.topic,
          sub: set.sub,
          examHint: 'AP Police · State PSC · GK',
          sprintId: 'apgk',
          q,
          opts,
          exp,
        });
      }
    }
  }
  for (const set of CUR_GK) {
    for (const [q, opts, exp] of set.items) {
      if (opts.length === 4) {
        out.push({
          topic: set.topic,
          sub: set.sub,
          examHint: 'SSC · Railways · Banking · UPSC',
          sprintId: 'ga',
          q,
          opts,
          exp,
        });
      }
    }
  }
  cachedPool = out;
  return out;
}

/** Deterministic daily question for a given dateKey and offset (0 = Question of the Day, 1..4 = bonus). */
export function getDailyQuestion(dateKey = todayKey(), offset = 0): DailyQuestion {
  const pool = getPool();
  // Prefer bilingual AP Police questions for offset 0 on even-hash days, general GK on odd-hash days
  const apCount = CUR_AP_POLICE.reduce((a, s) => a + s.items.length, 0);
  const seed = hashStr(`qotd:${dateKey}:${offset}`);
  const rng = mulberry32(seed);
  const idx = offset === 0 && seed % 2 === 0
    ? Math.floor(rng() * Math.max(1, apCount))
    : Math.floor(rng() * pool.length);
  const raw = pool[idx % pool.length];
  // Deterministically shuffle options while tracking the correct answer (raw.opts[0])
  const order = [0, 1, 2, 3];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const opts = order.map((k) => raw.opts[k]);
  const answer = order.indexOf(0);
  const telugu = teluguOf({ q: raw.q, opts });
  return {
    id: `${dateKey}#${offset}`,
    topic: raw.topic,
    sub: raw.sub,
    examHint: raw.examHint,
    q: raw.q,
    opts,
    answer,
    exp: raw.exp,
    telugu,
    sprintId: raw.sprintId,
  };
}

export function loadQotd(): QotdRecord {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (parsed && typeof parsed === 'object' && parsed.byDate) return parsed;
  } catch { /* ignore */ }
  return { byDate: {} };
}

export function saveQotdAnswer(id: string, picked: number, correct: boolean, dateKey = todayKey()): QotdRecord {
  const rec = loadQotd();
  const list = rec.byDate[dateKey] ? [...rec.byDate[dateKey]] : [];
  if (!list.some((x) => x.id === id)) {
    list.push({ id, picked, correct });
    rec.byDate[dateKey] = list;
    try {
      localStorage.setItem(KEY, JSON.stringify(rec));
    } catch { /* ignore */ }
  }
  return rec;
}

export function qotdStats(rec = loadQotd(), today = todayKey()): {
  solvedToday: number;
  correctToday: number;
  totalSolved: number;
  streakDays: number;
} {
  const todayList = rec.byDate[today] || [];
  let totalSolved = 0;
  for (const list of Object.values(rec.byDate)) totalSolved += list.length;

  // Compute consecutive days ending today (or yesterday)
  let streakDays = 0;
  const d = new Date();
  const fmt = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  if (!(rec.byDate[fmt(d)]?.length)) {
    d.setDate(d.getDate() - 1);
  }
  while (rec.byDate[fmt(d)]?.length) {
    streakDays++;
    d.setDate(d.getDate() - 1);
  }

  return {
    solvedToday: todayList.length,
    correctToday: todayList.filter((x) => x.correct).length,
    totalSolved,
    streakDays,
  };
}

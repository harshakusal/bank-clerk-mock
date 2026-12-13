import type { CSet } from './cur-sci';
import { CA, CA_CATS } from '../data/currentAffairs';

/** Verified 2025–26 Current Affairs MCQs (src/p/data/currentAffairs.ts) exposed to the mock-paper engine.
 *  Economy / RBI / banking items go to the Banking & Insurance subject (every banking section pulls them);
 *  all other categories go to General Awareness → "Current Affairs" (SSC, Railways, Police, UPSC, state exams that use GA).
 *  Format: [question, [correct, ...wrong], explanation, difficulty]. Options are shuffled at draw time and ids are content-hashed,
 *  so these questions take part in the cross-mock no-repeat registry like any other curated question. */
export const CA_BANK_TOPIC = 'Current Affairs';
export const CA_BANK_TOPIC_BANKING = 'Current Banking & Economy';
export const CUR_CA: CSet[] = CA_CATS.map((cat) => {
  const bank = cat === 'Economy, RBI & Banking';
  return {
    subject: bank ? 'banking' : 'gk', topic: bank ? CA_BANK_TOPIC_BANKING : CA_BANK_TOPIC, sub: bank ? 'RBI, economy & finance updates (2025–26)' : cat,
    items: CA.filter((c) => c.cat === cat).map((c) => {
      const right = c.q.o[c.q.a]; const wrong = c.q.o.filter((_, i) => i !== c.q.a);
      return [c.q.q, [right, ...wrong], c.q.e + ' (' + c.title + ', ' + c.date + ')', 2] as [string, string[], string, 1 | 2 | 3];
    }),
  };
}).filter((s) => s.items.length);

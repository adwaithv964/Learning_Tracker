import { addDays, type IsoDate } from '../date';
import type { ReviewCard, ReviewResult } from '../db';

export const LEITNER_INTERVALS: Record<number, number> = {
  0: 1,
  1: 3,
  2: 7,
  3: 21,
  4: 60,
  5: 60,
};

export const MAX_CARD_STAGE = 5;

export interface CardScheduleUpdate {
  stageBefore: number;
  stageAfter: number;
  dueDate: IsoDate;
  lastReviewed: IsoDate;
}

export function nextCardSchedule(
  currentStage: number,
  result: ReviewResult,
  today: IsoDate,
): CardScheduleUpdate {
  const safeStage = Math.max(0, Math.min(MAX_CARD_STAGE, Math.trunc(currentStage)));

  if (result === 'again') {
    return {
      stageBefore: safeStage,
      stageAfter: 0,
      dueDate: addDays(today, 1),
      lastReviewed: today,
    };
  }

  const intervalDays = LEITNER_INTERVALS[safeStage] ?? 60;
  const stageAfter = Math.min(MAX_CARD_STAGE, safeStage + 1);
  return {
    stageBefore: safeStage,
    stageAfter,
    dueDate: addDays(today, intervalDays),
    lastReviewed: today,
  };
}

export function selectDueQueue(
  cards: readonly ReviewCard[],
  today: IsoDate,
  dailyLimit = 20,
): ReviewCard[] {
  const cap = Math.max(1, dailyLimit);
  return cards
    .filter((card) => card.stage < MAX_CARD_STAGE && card.due_date <= today)
    .sort(
      (a, b) => a.due_date.localeCompare(b.due_date) || a.created_at.localeCompare(b.created_at),
    )
    .slice(0, cap);
}

export interface CardDraft {
  front: string;
  back: string;
}

export function extractCardDraftsFromDiary(
  learned: string,
  ownWords: string,
  doubts: string,
): CardDraft[] {
  const combined = [learned, ownWords, doubts]
    .join('\n')
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((line) => line.length > 0);

  const drafts: CardDraft[] = [];
  for (const line of combined) {
    const sepMatch = line.match(/^(.+?)\s*(?:->|:|—|-)\s+(.+)$/);
    if (sepMatch && sepMatch[1] && sepMatch[2]) {
      drafts.push({ front: sepMatch[1].trim(), back: sepMatch[2].trim() });
    } else {
      drafts.push({ front: line, back: '' });
    }
  }
  return drafts.length > 0 ? drafts : [{ front: '', back: '' }];
}

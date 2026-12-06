import { describe, expect, it } from 'vitest';
import type { ReviewCard } from '../db';
import {
  extractCardDraftsFromDiary,
  LEITNER_INTERVALS,
  nextCardSchedule,
  selectDueQueue,
} from './spaced';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';

function makeCard(overrides: Partial<ReviewCard>): ReviewCard {
  return {
    id: 'c1',
    user_id: UID,
    resource_id: null,
    front: 'Port 22',
    back: 'SSH',
    stage: 0,
    due_date: '2026-12-07',
    last_reviewed: null,
    source_plan_date: null,
    created_at: NOW,
    updated_at: NOW,
    ...overrides,
  };
}

describe('spaced repetition logic', () => {
  it('transitions every stage 0..5 on got_it using Leitner intervals', () => {
    expect(LEITNER_INTERVALS).toEqual({ 0: 1, 1: 3, 2: 7, 3: 21, 4: 60, 5: 60 });

    expect(nextCardSchedule(0, 'got_it', '2026-12-07')).toEqual({
      stageBefore: 0,
      stageAfter: 1,
      dueDate: '2026-12-08',
      lastReviewed: '2026-12-07',
    });
    expect(nextCardSchedule(1, 'got_it', '2026-12-07').dueDate).toBe('2026-12-10');
    expect(nextCardSchedule(2, 'got_it', '2026-12-07').dueDate).toBe('2026-12-14');
    expect(nextCardSchedule(3, 'got_it', '2026-12-07').dueDate).toBe('2026-12-28');
    expect(nextCardSchedule(4, 'got_it', '2026-12-07')).toMatchObject({
      stageBefore: 4,
      stageAfter: 5,
      dueDate: '2027-02-05',
    });
    expect(nextCardSchedule(5, 'got_it', '2026-12-07')).toMatchObject({
      stageBefore: 5,
      stageAfter: 5,
      dueDate: '2027-02-05',
    });
  });

  it('resets to stage 0 and schedules due tomorrow on again', () => {
    expect(nextCardSchedule(3, 'again', '2026-01-31')).toEqual({
      stageBefore: 3,
      stageAfter: 0,
      dueDate: '2026-02-01',
      lastReviewed: '2026-01-31',
    });
    expect(nextCardSchedule(2, 'again', '2024-02-28').dueDate).toBe('2024-02-29');
    expect(nextCardSchedule(2, 'again', '2026-02-28').dueDate).toBe('2026-03-01');
  });

  it('filters due queue oldest first, excludes mastered/future cards, and applies cap', () => {
    const cards = [
      makeCard({ id: 'future', due_date: '2026-12-08', stage: 0 }),
      makeCard({ id: 'mastered', due_date: '2026-12-01', stage: 5 }),
      makeCard({ id: 'today', due_date: '2026-12-07', stage: 1 }),
      makeCard({ id: 'oldest', due_date: '2026-12-03', stage: 2 }),
      makeCard({ id: 'mid', due_date: '2026-12-05', stage: 0 }),
    ];

    const queue = selectDueQueue(cards, '2026-12-07', 2);
    expect(queue.map((c) => c.id)).toEqual(['oldest', 'mid']);
  });

  it('extracts editable front/back drafts from diary lines', () => {
    const drafts = extractCardDraftsFromDiary(
      '- Port 443 -> HTTPS\nSQLi: Union SELECT needs matching columns',
      'Always parameterize queries',
      '',
    );

    expect(drafts).toEqual([
      { front: 'Port 443', back: 'HTTPS' },
      { front: 'SQLi', back: 'Union SELECT needs matching columns' },
      { front: 'Always parameterize queries', back: '' },
    ]);
  });
});

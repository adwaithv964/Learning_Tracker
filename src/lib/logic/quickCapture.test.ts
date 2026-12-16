import { describe, expect, it } from 'vitest';
import type { Task } from '../db';
import {
  MAX_QUICK_TITLE_LENGTH,
  normalizeQuickTitle,
  partitionNightlyTasks,
  partitionTodayTasks,
} from './quickCapture';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: 't1',
    user_id: UID,
    plan_date: '2026-12-07',
    resource_id: null,
    title: 'Task',
    planned_start: null,
    planned_minutes: 25,
    status: 'todo',
    done_at: null,
    moved_from: null,
    source: 'planned',
    sort: 0,
    created_at: NOW,
    updated_at: NOW,
    ...overrides,
  };
}

describe('quickCapture logic', () => {
  it('trims whitespace, rejects empty input, and caps very long titles', () => {
    expect(normalizeQuickTitle('   ')).toBe('');
    expect(normalizeQuickTitle('  Read RFC 9110  ')).toBe('Read RFC 9110');
    const longText = 'a'.repeat(MAX_QUICK_TITLE_LENGTH + 40);
    expect(normalizeQuickTitle(longText)).toHaveLength(MAX_QUICK_TITLE_LENGTH);
  });

  it('partitions today tasks into planned vs quick and excludes moved tasks', () => {
    const tasks = [
      makeTask({ id: 'p1', source: 'planned', status: 'todo' }),
      makeTask({ id: 'p2', source: 'planned', status: 'moved' }),
      makeTask({ id: 'q1', source: 'quick', status: 'done' }),
      makeTask({ id: 'q2', source: 'quick', status: 'todo' }),
      makeTask({ id: 'q3', source: 'quick', status: 'moved' }),
    ];

    const { plannedTasks, quickTasks } = partitionTodayTasks(tasks);
    expect(plannedTasks.map((t) => t.id)).toEqual(['p1']);
    expect(quickTasks.map((t) => t.id)).toEqual(['q1', 'q2']);
  });

  it('lists completed quick items under Also done today in nightly review', () => {
    const tasks = [
      makeTask({ id: 'p1', source: 'planned', status: 'done' }),
      makeTask({ id: 'q1', source: 'quick', status: 'done' }),
      makeTask({ id: 'q2', source: 'quick', status: 'todo' }),
    ];

    const { reviewTasks, alsoDoneToday } = partitionNightlyTasks(tasks);
    expect(reviewTasks.map((t) => t.id)).toEqual(['p1', 'q2']);
    expect(alsoDoneToday.map((t) => t.id)).toEqual(['q1']);
  });
});

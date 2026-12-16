import { describe, expect, it } from 'vitest';
import type { Resource, Task } from '../db';
import { findNonActiveTaskResources, normalizePriorities, planCarryOver } from './carryover';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: 't1',
    user_id: UID,
    plan_date: '2026-12-07',
    resource_id: null,
    title: 'Solve SQLi Lab',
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

function makeResource(overrides: Partial<Resource>): Resource {
  return {
    id: 'r1',
    user_id: UID,
    title: 'PortSwigger',
    category: 'web-sec',
    provider: null,
    url: null,
    phase: 1,
    status: 'active',
    notes: null,
    sort: 0,
    done_at: null,
    created_at: NOW,
    updated_at: NOW,
    ...overrides,
  };
}

describe('carryover logic', () => {
  it('copies todo tasks to D+1 with moved_from and skips done/moved/skipped', () => {
    const source = [
      makeTask({ id: 't1', title: 'Pending 1', sort: 0, resource_id: 'r1', planned_minutes: 50 }),
      makeTask({ id: 't2', title: 'Already Done', status: 'done', sort: 1 }),
      makeTask({ id: 't3', title: 'Skipped', status: 'skipped', sort: 2 }),
      makeTask({ id: 't4', title: 'Already Moved', status: 'moved', sort: 3 }),
      makeTask({ id: 't5', title: 'Pending 2', sort: 4 }),
    ];

    const result = planCarryOver(source, [], '2026-12-08');

    expect(result.originalIdsToMarkMoved).toEqual(['t1', 't5']);
    expect(result.toCreate).toEqual([
      {
        plan_date: '2026-12-08',
        resource_id: 'r1',
        title: 'Pending 1',
        planned_start: null,
        planned_minutes: 50,
        status: 'todo',
        moved_from: 't1',
        source: 'planned',
        sort: 0,
      },
      {
        plan_date: '2026-12-08',
        resource_id: null,
        title: 'Pending 2',
        planned_start: null,
        planned_minutes: 25,
        status: 'todo',
        moved_from: 't5',
        source: 'planned',
        sort: 1,
      },
    ]);
  });

  it('is idempotent when run twice after originals are marked moved', () => {
    const updatedSource = [makeTask({ id: 't1', status: 'moved' })];
    const targetTasks = [makeTask({ id: 't2', plan_date: '2026-12-08', moved_from: 't1' })];

    const secondRun = planCarryOver(updatedSource, targetTasks, '2026-12-08');
    expect(secondRun.toCreate).toEqual([]);
    expect(secondRun.originalIdsToMarkMoved).toEqual([]);
  });

  it('does not duplicate if target copy already exists while source is still todo', () => {
    const source = [makeTask({ id: 't1', status: 'todo' }), makeTask({ id: 't3', status: 'todo' })];
    const existingTarget = [
      makeTask({ id: 't2', plan_date: '2026-12-08', moved_from: 't1', sort: 3 }),
    ];

    const result = planCarryOver(source, existingTarget, '2026-12-08');
    expect(result.originalIdsToMarkMoved).toEqual(['t1', 't3']);
    expect(result.toCreate).toHaveLength(1);
    expect(result.toCreate[0]).toMatchObject({ moved_from: 't3', sort: 4 });
  });

  it('supports carrying a selected subset of tasks', () => {
    const source = [makeTask({ id: 't1' }), makeTask({ id: 't2' })];
    const result = planCarryOver(source, [], '2026-12-08', new Set(['t2']));

    expect(result.originalIdsToMarkMoved).toEqual(['t2']);
    expect(result.toCreate.map((t) => t.moved_from)).toEqual(['t2']);
  });

  it('detects planned tasks linked to non-active resources and normalizes priorities', () => {
    const resources = [
      makeResource({ id: 'r1', status: 'active' }),
      makeResource({ id: 'r2', title: 'HTB', status: 'todo' }),
    ];
    const tasks = [
      makeTask({ id: 't1', resource_id: 'r1', status: 'todo' }),
      makeTask({ id: 't2', resource_id: 'r2', status: 'todo' }),
      makeTask({ id: 't3', resource_id: 'r2', status: 'moved' }),
    ];

    const warnings = findNonActiveTaskResources(tasks, resources);
    expect(warnings.map((r) => r.id)).toEqual(['r2']);
    expect(normalizePriorities(['  One ', '', 'Two', 'Three', 'Four'])).toEqual([
      'One',
      'Two',
      'Three',
    ]);
  });

  it('carries pending quick items and skips completed quick items', () => {
    const source = [
      makeTask({ id: 'q-done', source: 'quick', status: 'done', title: 'Finished quick' }),
      makeTask({ id: 'q-todo', source: 'quick', status: 'todo', title: 'Pending quick' }),
    ];

    const result = planCarryOver(source, [], '2026-12-08');
    expect(result.originalIdsToMarkMoved).toEqual(['q-todo']);
    expect(result.toCreate).toHaveLength(1);
    expect(result.toCreate[0]).toMatchObject({
      title: 'Pending quick',
      source: 'planned',
      moved_from: 'q-todo',
    });
  });
});

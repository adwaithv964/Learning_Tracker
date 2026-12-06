import { describe, expect, it } from 'vitest';
import seedJson from '../../../docs/seed-resources.json';
import type { Resource, ResourceStep, StudySession } from '../db';
import {
  computeMinutesByResource,
  computeStepProgress,
  formatResourceError,
  getReorderSwap,
  groupResourcesByPhase,
  parseSeedResources,
  safeExternalHref,
} from './resources';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';

function makeResource(overrides: Partial<Resource>): Resource {
  return {
    id: 'r1',
    user_id: UID,
    title: 'Sample',
    category: 'cyber',
    provider: null,
    url: null,
    phase: 1,
    status: 'todo',
    notes: null,
    sort: 0,
    done_at: null,
    created_at: NOW,
    updated_at: NOW,
    ...overrides,
  };
}

describe('resource logic', () => {
  it('parses docs/seed-resources.json with per-phase sort indices', () => {
    const parsed = parseSeedResources(seedJson);
    expect(parsed.length).toBe(25);
    expect(parsed[0]).toMatchObject({ phase: 1, status: 'todo', sort: 0 });
    const phase4 = parsed.filter((r) => r.phase === 4);
    expect(phase4.map((r) => r.sort)).toEqual([0, 1]);
  });

  it('sanitizes external URLs to allow only http/https', () => {
    expect(safeExternalHref('https://portswigger.net/web-security')).toBe(
      'https://portswigger.net/web-security',
    );
    expect(safeExternalHref('javascript:alert(1)')).toBeNull();
    expect(safeExternalHref('not a url')).toBeNull();
    expect(safeExternalHref('')).toBeNull();
  });

  it('groups by phase and computes step progress and study minutes', () => {
    const grouped = groupResourcesByPhase([
      makeResource({ id: 'b', phase: 1, sort: 2 }),
      makeResource({ id: 'a', phase: 1, sort: 1 }),
      makeResource({ id: 'c', phase: 4, sort: 0 }),
    ]);
    expect(grouped[1].map((r) => r.id)).toEqual(['a', 'b']);
    expect(grouped[4].map((r) => r.id)).toEqual(['c']);

    const steps: ResourceStep[] = [
      {
        id: 's1',
        user_id: UID,
        resource_id: 'a',
        title: '1',
        done: true,
        sort: 0,
        updated_at: NOW,
      },
      {
        id: 's2',
        user_id: UID,
        resource_id: 'a',
        title: '2',
        done: false,
        sort: 1,
        updated_at: NOW,
      },
    ];
    expect(computeStepProgress(steps)).toEqual({ done: 1, total: 2, pct: 50 });

    const sessions: StudySession[] = [
      {
        id: 'ss1',
        user_id: UID,
        resource_id: 'a',
        task_id: null,
        session_date: '2026-12-07',
        minutes: 25,
        kind: 'pomodoro',
        created_at: NOW,
        updated_at: NOW,
      },
      {
        id: 'ss2',
        user_id: UID,
        resource_id: 'a',
        task_id: null,
        session_date: '2026-12-07',
        minutes: 15,
        kind: 'manual',
        created_at: NOW,
        updated_at: NOW,
      },
    ];
    expect(computeMinutesByResource(sessions)).toEqual({ a: 40 });
  });

  it('computes reorder swaps cleanly even when initial sorts match', () => {
    const items = [makeResource({ id: 'a', sort: 0 }), makeResource({ id: 'b', sort: 0 })];
    expect(getReorderSwap(items, 'a', 'up')).toBeNull();
    expect(getReorderSwap(items, 'b', 'up')).toEqual([
      { id: 'b', sort: 0 },
      { id: 'a', sort: 1 },
    ]);
  });

  it('formats active-limit trigger errors cleanly', () => {
    expect(
      formatResourceError(new Error('Active limit reached (2). Pause or finish one first.')),
    ).toBe('Active limit reached (2). Pause or finish an active resource first.');
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockFrom = vi.fn();

vi.mock('../supabase', () => ({
  getSupabaseClient: () => ({
    from: mockFrom,
  }),
}));

import {
  createReviewLog,
  listDailyStats,
  listResources,
  upsertDailyPlan,
  upsertHabitLog,
} from './index';

const UID = '11111111-1111-4111-8111-111111111111';
const RID = '22222222-2222-4222-8222-222222222222';
const NOW = '2026-12-07T00:00:00Z';

function makeChain(result: { data: unknown; error: unknown }) {
  const chain: Record<string, unknown> = {};
  const self = () => chain;
  chain.select = vi.fn(self);
  chain.eq = vi.fn(self);
  chain.gte = vi.fn(self);
  chain.lte = vi.fn(self);
  chain.order = vi.fn(self);
  chain.insert = vi.fn(self);
  chain.upsert = vi.fn(self);
  chain.single = vi.fn().mockResolvedValue(result);
  chain.then = (resolve: (v: unknown) => void) => Promise.resolve(result).then(resolve);
  return chain;
}

describe('DB CRUD layer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists and validates resources', async () => {
    const row = {
      id: RID,
      user_id: UID,
      title: 'PortSwigger',
      category: 'web-sec',
      provider: 'PortSwigger',
      url: null,
      phase: 1,
      status: 'active',
      notes: null,
      sort: 0,
      done_at: null,
      created_at: NOW,
      updated_at: NOW,
    };
    const chain = makeChain({ data: [row], error: null });
    mockFrom.mockReturnValue(chain);

    const rows = await listResources(UID);
    expect(mockFrom).toHaveBeenCalledWith('resources');
    expect(rows).toHaveLength(1);
    expect(rows[0]?.status).toBe('active');
  });

  it('upserts daily plans and habit logs', async () => {
    const planChain = makeChain({
      data: {
        id: RID,
        user_id: UID,
        plan_date: '2026-12-07',
        priorities: ['Finish SQLi lab'],
        energy: 4,
        focus: 4,
        learned: null,
        own_words: null,
        doubts: null,
        reviewed_at: null,
        updated_at: NOW,
      },
      error: null,
    });
    mockFrom.mockReturnValueOnce(planChain);

    const plan = await upsertDailyPlan(UID, {
      plan_date: '2026-12-07',
      priorities: ['Finish SQLi lab'],
    });
    expect(plan.priorities).toEqual(['Finish SQLi lab']);

    const habitChain = makeChain({
      data: {
        habit_id: RID,
        user_id: UID,
        log_date: '2026-12-07',
        done: true,
        updated_at: NOW,
      },
      error: null,
    });
    mockFrom.mockReturnValueOnce(habitChain);

    const log = await upsertHabitLog(UID, {
      habit_id: RID,
      log_date: '2026-12-07',
      done: true,
    });
    expect(log.done).toBe(true);
  });

  it('creates review logs and reads v_daily_stats', async () => {
    const logChain = makeChain({
      data: {
        id: RID,
        card_id: RID,
        user_id: UID,
        reviewed_on: '2026-12-07',
        result: 'got_it',
        stage_before: 0,
        stage_after: 1,
        created_at: NOW,
      },
      error: null,
    });
    mockFrom.mockReturnValueOnce(logChain);

    const reviewLog = await createReviewLog(UID, {
      card_id: RID,
      reviewed_on: '2026-12-07',
      result: 'got_it',
      stage_before: 0,
      stage_after: 1,
    });
    expect(reviewLog.stage_after).toBe(1);

    const statsChain = makeChain({
      data: [
        {
          user_id: UID,
          day: '2026-12-07',
          minutes: 25,
          tasks_done: 1,
          tasks_total: 2,
        },
      ],
      error: null,
    });
    mockFrom.mockReturnValueOnce(statsChain);

    const stats = await listDailyStats(UID, '2026-12-01', '2026-12-07');
    expect(mockFrom).toHaveBeenLastCalledWith('v_daily_stats');
    expect(stats[0]?.minutes).toBe(25);
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockSelect = vi.fn();
const mockEq = vi.fn();
const mockMaybeSingle = vi.fn();
const mockSingle = vi.fn();
const mockUpsert = vi.fn();
const mockFrom = vi.fn();

vi.mock('../supabase', () => ({
  getSupabaseClient: () => ({
    from: mockFrom,
  }),
}));

import { ensureUserSettings } from './userSettings';

const VALID_ROW = {
  user_id: '11111111-1111-4111-8111-111111111111',
  theme: 'light',
  timezone: 'Asia/Kolkata',
  max_active: 2,
  plan_reminder: '21:30:00',
  review_reminder: '21:00:00',
  daily_card_limit: 20,
  pomodoro_minutes: 25,
  today_layout: null,
  created_at: '2026-12-06T00:00:00Z',
  updated_at: '2026-12-06T00:00:00Z',
};

describe('ensureUserSettings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFrom.mockReturnValue({
      select: mockSelect,
      upsert: mockUpsert,
    });
    mockSelect.mockReturnValue({ eq: mockEq });
    mockEq.mockReturnValue({
      maybeSingle: mockMaybeSingle,
      single: mockSingle,
    });
  });

  it('returns existing user_settings without inserting', async () => {
    mockMaybeSingle.mockResolvedValue({ data: VALID_ROW, error: null });

    const result = await ensureUserSettings(VALID_ROW.user_id);

    expect(result.user_id).toBe(VALID_ROW.user_id);
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it('creates user_settings on first login when none exists', async () => {
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });
    mockUpsert.mockResolvedValue({ error: null });
    mockSingle.mockResolvedValue({ data: VALID_ROW, error: null });

    const result = await ensureUserSettings(VALID_ROW.user_id);

    expect(mockUpsert).toHaveBeenCalledWith(
      { user_id: VALID_ROW.user_id },
      { onConflict: 'user_id', ignoreDuplicates: true },
    );
    expect(result.max_active).toBe(2);
  });
});

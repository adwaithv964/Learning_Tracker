import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { todayInTimezone } from '../../lib/date';
import type { Habit, HabitLog } from '../../lib/db';
import { AuthContext, type AuthContextValue } from '../auth/authContext';
import { StatsPage } from './StatsPage';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';
const TODAY = todayInTimezone('Asia/Kolkata');

const mockCreateHabit = vi.fn();
const mockCreateHabitsBulk = vi.fn();
const mockUpsertHabitLog = vi.fn();
let mockHabits: Habit[] = [];
let mockHabitLogs: HabitLog[] = [];

vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('recharts')>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactNode }) => (
      <div style={{ width: 320, height: 180 }}>{children}</div>
    ),
  };
});

vi.mock('../../lib/db', () => ({
  useUserSettings: () => ({ data: { timezone: 'Asia/Kolkata' } }),
  useDailyStats: () => ({
    data: [{ user_id: UID, day: TODAY, minutes: 50, tasks_done: 3, tasks_total: 4, quick_done: 2 }],
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useAllStudySessions: () => ({ data: [] }),
  useResources: () => ({ data: [] }),
  useReviewLogsRange: () => ({ data: [] }),
  useHabits: () => ({
    data: mockHabits,
    isSuccess: true,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useHabitLogsRange: () => ({ data: mockHabitLogs }),
  useCreateHabit: () => ({ mutateAsync: mockCreateHabit, isPending: false }),
  useCreateHabitsBulk: () => ({ mutateAsync: mockCreateHabitsBulk, isPending: false }),
  useUpsertHabitLog: () => ({ mutateAsync: mockUpsertHabitLog, isPending: false }),
}));

function renderStats() {
  const auth: AuthContextValue = {
    session: null,
    user: { id: UID, email: 'learner@example.com' } as User,
    loading: false,
    configured: true,
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
  };
  render(
    <AuthContext.Provider value={auth}>
      <StatsPage />
    </AuthContext.Provider>,
  );
}

describe('StatsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    mockHabits = [
      { id: 'h1', user_id: UID, name: 'Python 25 min', sort: 0, archived: false, updated_at: NOW },
      { id: 'h2', user_id: UID, name: 'Slept 7h+', sort: 1, archived: false, updated_at: NOW },
    ];
    mockHabitLogs = [
      { habit_id: 'h1', user_id: UID, log_date: TODAY, done: true, updated_at: NOW },
    ];
  });

  it('displays streak, 30-day minutes, unplanned wins, and derived today habit score', () => {
    renderStats();

    expect(screen.getAllByText('1d').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('50m')).toBeInTheDocument();
    expect(screen.getByText('5/10')).toBeInTheDocument();
    expect(screen.getByText('Unplanned wins')).toBeInTheDocument();
    expect(screen.getByText('1 planned · 2 this week')).toBeInTheDocument();
  });

  it('starts empty for new users and lets them load common habits or add their own', async () => {
    mockHabits = [];
    mockHabitLogs = [];
    mockCreateHabitsBulk.mockResolvedValue([]);
    mockCreateHabit.mockResolvedValue({});

    renderStats();
    expect(mockCreateHabitsBulk).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Load common habits' }));
    await waitFor(() => expect(mockCreateHabitsBulk).toHaveBeenCalledTimes(1));
    expect(mockCreateHabitsBulk.mock.calls[0]?.[0]).toHaveLength(8);

    fireEvent.change(screen.getByLabelText('Add your own habit'), {
      target: { value: 'Practice SQL' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add habit' }));
    await waitFor(() =>
      expect(mockCreateHabit).toHaveBeenCalledWith({ name: 'Practice SQL', sort: 0 }),
    );
  });

  it('toggles a cell in the monthly habit grid', async () => {
    mockUpsertHabitLog.mockResolvedValue({});
    renderStats();

    fireEvent.click(screen.getByRole('button', { name: `Slept 7h+ on ${TODAY}` }));
    await waitFor(() =>
      expect(mockUpsertHabitLog).toHaveBeenCalledWith({
        habit_id: 'h2',
        log_date: TODAY,
        done: true,
      }),
    );
  });
});

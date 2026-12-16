import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { todayInTimezone } from '../../lib/date';
import type { Task } from '../../lib/db';
import { AuthContext, type AuthContextValue } from '../auth/authContext';
import { NightlyReviewPage } from './NightlyReviewPage';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';
const TODAY = todayInTimezone('Asia/Kolkata');

const mockUpdateTask = vi.fn();
const mockCarryOver = vi.fn();
const mockUpsertPlan = vi.fn();
const mockCreateCards = vi.fn();
let mockTodayTasks: Task[] = [];

vi.mock('../../lib/db', () => ({
  useUserSettings: () => ({ data: { timezone: 'Asia/Kolkata' } }),
  useDailyPlan: () => ({ data: null, isLoading: false, isError: false }),
  useTasksByDate: (_uid: string, date: string) => ({
    data: date === TODAY ? mockTodayTasks : [],
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useUpdateTask: () => ({ mutateAsync: mockUpdateTask, isPending: false }),
  useCarryOverTasks: () => ({ mutateAsync: mockCarryOver, isPending: false }),
  useUpsertDailyPlan: () => ({ mutateAsync: mockUpsertPlan, isPending: false }),
  useCreateReviewCards: () => ({ mutateAsync: mockCreateCards, isPending: false }),
}));

function renderReview() {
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
      <MemoryRouter initialEntries={['/nightly-review']}>
        <Routes>
          <Route path="/nightly-review" element={<NightlyReviewPage />} />
          <Route path="/plan" element={<h1>Plan Route</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('NightlyReviewPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTodayTasks = [
      {
        id: 't1',
        user_id: UID,
        plan_date: TODAY,
        resource_id: null,
        title: 'Finish Lab 1',
        planned_start: null,
        planned_minutes: 25,
        status: 'todo',
        done_at: null,
        moved_from: null,
        source: 'planned',
        sort: 0,
        created_at: NOW,
        updated_at: NOW,
      },
      {
        id: 'q1',
        user_id: UID,
        plan_date: TODAY,
        resource_id: null,
        title: 'Spontaneous SQLi writeup',
        planned_start: null,
        planned_minutes: 25,
        status: 'done',
        done_at: NOW,
        moved_from: null,
        source: 'quick',
        sort: 1,
        created_at: NOW,
        updated_at: NOW,
      },
    ];
  });

  it('lists completed quick items under Also done today and carries only pending tasks to tomorrow', async () => {
    mockCarryOver.mockResolvedValue(undefined);
    mockUpsertPlan.mockResolvedValue({});
    renderReview();

    expect(screen.getByRole('heading', { name: 'Also done today' })).toBeInTheDocument();
    expect(screen.getByText('Spontaneous SQLi writeup')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Carry all (1) to tomorrow' }));
    await waitFor(() => expect(mockCarryOver).toHaveBeenCalledTimes(1));
    expect(mockCarryOver.mock.calls[0]?.[0]).toMatchObject({
      originalIdsToMarkMoved: ['t1'],
    });

    fireEvent.change(screen.getByLabelText('What I learned'), {
      target: { value: 'Union-based SQLi column counting' },
    });
    fireEvent.change(screen.getByLabelText('Energy'), { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: 'Finish & plan tomorrow' }));

    await waitFor(() =>
      expect(mockUpsertPlan).toHaveBeenCalledWith(
        expect.objectContaining({
          plan_date: TODAY,
          energy: 4,
          learned: 'Union-based SQLi column counting',
        }),
      ),
    );
    expect(await screen.findByText('Plan Route')).toBeInTheDocument();
  });

  it('creates review cards due tomorrow from diary text', async () => {
    mockCreateCards.mockResolvedValue([]);
    renderReview();

    fireEvent.change(screen.getByLabelText('What I learned'), {
      target: { value: 'Port 22 -> SSH' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Make review cards' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save cards' }));

    await waitFor(() => expect(mockCreateCards).toHaveBeenCalledTimes(1));
    expect(mockCreateCards.mock.calls[0]?.[0]?.[0]).toMatchObject({
      front: 'Port 22',
      back: 'SSH',
      source_plan_date: TODAY,
    });
  });
});

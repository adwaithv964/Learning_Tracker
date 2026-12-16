import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addDays, todayInTimezone } from '../../lib/date';
import type { Resource, Task } from '../../lib/db';
import { AuthContext, type AuthContextValue } from '../auth/authContext';
import { PlanPage } from './PlanPage';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';
const TODAY = todayInTimezone('Asia/Kolkata');
const TOMORROW = addDays(TODAY, 1);

const mockUpsertPlan = vi.fn();
const mockCreateTask = vi.fn();
const mockCarryOver = vi.fn();
let mockTasksByDate: Record<string, Task[]> = {};
let mockResources: Resource[] = [];

vi.mock('../../lib/db', () => ({
  useUserSettings: () => ({ data: { timezone: 'Asia/Kolkata' } }),
  useDailyPlan: () => ({ data: { priorities: ['Lab 1'] }, isLoading: false, isError: false }),
  useTasksByDate: (_uid: string, date: string) => ({
    data: mockTasksByDate[date] ?? [],
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useResources: () => ({ data: mockResources }),
  useUpsertDailyPlan: () => ({ mutateAsync: mockUpsertPlan, isPending: false }),
  useCreateTask: () => ({ mutateAsync: mockCreateTask, isPending: false }),
  useUpdateTask: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useDeleteTask: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useCarryOverTasks: () => ({ mutateAsync: mockCarryOver, isPending: false }),
}));

function renderPlan() {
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
      <MemoryRouter>
        <PlanPage />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('PlanPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTasksByDate = {};
    mockResources = [];
  });

  it('warns when a planned task links to a non-active resource', () => {
    mockResources = [
      {
        id: 'r1',
        user_id: UID,
        title: 'HTB Academy',
        category: 'labs',
        provider: null,
        url: null,
        phase: 3,
        status: 'todo',
        notes: null,
        sort: 0,
        done_at: null,
        created_at: NOW,
        updated_at: NOW,
      },
    ];
    mockTasksByDate[TOMORROW] = [
      {
        id: 't1',
        user_id: UID,
        plan_date: TOMORROW,
        resource_id: 'r1',
        title: 'Start HTB',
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
    ];

    renderPlan();
    expect(screen.getByRole('status')).toHaveTextContent('HTB Academy (todo) is not active.');
  });

  it('pulls pending tasks from today into tomorrow via carry-over', async () => {
    mockTasksByDate[TODAY] = [
      {
        id: 't-prev',
        user_id: UID,
        plan_date: TODAY,
        resource_id: null,
        title: 'Unfinished Python task',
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
    ];
    mockCarryOver.mockResolvedValue(undefined);

    renderPlan();
    fireEvent.click(screen.getByRole('button', { name: 'Pull pending (1)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Carry 1 to this day' }));

    await waitFor(() => expect(mockCarryOver).toHaveBeenCalledTimes(1));
    expect(mockCarryOver.mock.calls[0]?.[0]).toMatchObject({
      originalIdsToMarkMoved: ['t-prev'],
    });
  });

  it('saves up to 3 priorities', async () => {
    mockUpsertPlan.mockResolvedValue({});
    renderPlan();

    fireEvent.change(screen.getByLabelText('Priority 2'), { target: { value: 'Read SQLi notes' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save priorities' }));

    await waitFor(() =>
      expect(mockUpsertPlan).toHaveBeenCalledWith({
        plan_date: TOMORROW,
        priorities: ['Lab 1', 'Read SQLi notes'],
      }),
    );
  });
});

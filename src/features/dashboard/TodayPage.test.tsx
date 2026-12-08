import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { todayInTimezone } from '../../lib/date';
import type { DailyPlan, Task } from '../../lib/db';
import { AuthContext, type AuthContextValue } from '../auth/authContext';
import { TodayPage } from './TodayPage';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';

const mockUpdateTask = vi.fn();
const mockCreateSession = vi.fn();
let mockPlan: DailyPlan | null = null;
let mockTasks: Task[] = [];
let mockDueCount = 4;

vi.mock('../../lib/db', () => ({
  useUserSettings: () => ({ data: { timezone: 'Asia/Kolkata', daily_card_limit: 20 } }),
  useDailyPlan: () => ({ data: mockPlan, isLoading: false, isError: false }),
  useTasksByDate: () => ({ data: mockTasks, isLoading: false, isError: false, refetch: vi.fn() }),
  useSessionsByDate: () => ({ data: [] }),
  useDueCards: () => ({ data: Array.from({ length: mockDueCount }, (_, i) => ({ id: `c${i}` })) }),
  useResources: () => ({ data: [] }),
  useDailyStats: () => ({ data: [] }),
  useUpdateTask: () => ({ mutateAsync: mockUpdateTask, isPending: false }),
  useCreateStudySession: () => ({ mutateAsync: mockCreateSession, isPending: false }),
}));

function renderToday() {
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
        <TodayPage />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('TodayPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    const today = todayInTimezone('Asia/Kolkata');
    mockPlan = {
      id: 'p1',
      user_id: UID,
      plan_date: today,
      priorities: ['Finish Python lab', 'Review ports'],
      energy: null,
      focus: null,
      learned: null,
      own_words: null,
      doubts: null,
      reviewed_at: null,
      updated_at: NOW,
    };
    mockTasks = [
      {
        id: 't1',
        user_id: UID,
        plan_date: today,
        resource_id: null,
        title: 'Python OOP block',
        planned_start: '09:00:00',
        planned_minutes: 25,
        status: 'todo',
        done_at: null,
        moved_from: null,
        sort: 0,
        created_at: NOW,
        updated_at: NOW,
      },
    ];
    mockDueCount = 4;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows priorities, due cards banner, and toggles task done with done_at', async () => {
    mockUpdateTask.mockResolvedValue({});
    renderToday();

    expect(screen.getByText('Finish Python lab')).toBeInTheDocument();
    expect(screen.getByText('Review due: 4 cards')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('checkbox', { name: /Python OOP block/i }));
    await waitFor(() =>
      expect(mockUpdateTask).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 't1',
          input: expect.objectContaining({ status: 'done' }),
        }),
      ),
    );
  });

  it('shows evening review banner after 20:00 IST when not reviewed yet', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-07T15:00:00.000Z')); // 20:30 IST
    renderToday();
    expect(screen.getByText('Review your day')).toBeInTheDocument();
  });

  it('logs a 25m pomodoro study_session when timer completes', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-07T04:00:00.000Z'));
    mockCreateSession.mockResolvedValue({});

    renderToday();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(25 * 60_000 + 1000);
    });

    expect(mockCreateSession).toHaveBeenCalledWith(
      expect.objectContaining({
        minutes: 25,
        kind: 'pomodoro',
      }),
    );
  });

  it('logs manual study minutes from the sheet', async () => {
    mockCreateSession.mockResolvedValue({});
    renderToday();

    fireEvent.click(screen.getByRole('button', { name: 'Log manual' }));
    fireEvent.change(screen.getByLabelText('Minutes studied'), { target: { value: '40' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log minutes' }));

    await waitFor(() =>
      expect(mockCreateSession).toHaveBeenCalledWith(
        expect.objectContaining({
          minutes: 40,
          kind: 'manual',
        }),
      ),
    );
  });

  it('shows mobile-only About & guide card hidden on desktop and dismisses Welcome card on first run', () => {
    mockPlan = null;
    mockTasks = [];
    mockDueCount = 0;

    renderToday();

    const guideLink = screen.getByRole('link', { name: 'About & guide' });
    expect(guideLink).toHaveAttribute('href', '/about');
    expect(guideLink.closest('div')).toHaveClass('lg:hidden');

    expect(screen.getByRole('heading', { name: 'Welcome to LearnFlow' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Quick start' })).toHaveAttribute(
      'href',
      '/about#quick-start',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss welcome card' }));
    expect(screen.queryByRole('heading', { name: 'Welcome to LearnFlow' })).not.toBeInTheDocument();
    expect(window.localStorage.getItem(`learnflow-welcome-dismissed:${UID}`)).toBe('true');
  });
});

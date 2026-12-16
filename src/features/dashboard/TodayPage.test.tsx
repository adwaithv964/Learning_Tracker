import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { todayInTimezone } from '../../lib/date';
import type { DailyPlan, Task } from '../../lib/db';
import type { TodayCardLayoutItem } from '../../lib/logic/todayLayout';
import { AuthContext, type AuthContextValue } from '../auth/authContext';
import { TodayPage } from './TodayPage';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';

const mockCreateTask = vi.fn();
const mockUpdateTask = vi.fn();
const mockDeleteTask = vi.fn();
const mockCreateSession = vi.fn();
const mockUpdateSettings = vi.fn();
let mockPlan: DailyPlan | null = null;
let mockTasks: Task[] = [];
let mockDueCount = 4;
let mockPomodoroMinutes = 25;
let mockTodayLayout: TodayCardLayoutItem[] | null = null;

vi.mock('../../lib/db', () => ({
  useUserSettings: () => ({
    data: {
      timezone: 'Asia/Kolkata',
      daily_card_limit: 20,
      pomodoro_minutes: mockPomodoroMinutes,
      today_layout: mockTodayLayout,
    },
  }),
  useDailyPlan: () => ({ data: mockPlan, isLoading: false, isError: false }),
  useTasksByDate: () => ({ data: mockTasks, isLoading: false, isError: false, refetch: vi.fn() }),
  useSessionsByDate: () => ({ data: [] }),
  useDueCards: () => ({ data: Array.from({ length: mockDueCount }, (_, i) => ({ id: `c${i}` })) }),
  useResources: () => ({ data: [] }),
  useDailyStats: () => ({ data: [] }),
  useCreateTask: () => ({ mutateAsync: mockCreateTask, isPending: false }),
  useUpdateTask: () => ({ mutateAsync: mockUpdateTask, isPending: false }),
  useDeleteTask: () => ({ mutateAsync: mockDeleteTask, isPending: false }),
  useCreateStudySession: () => ({ mutateAsync: mockCreateSession, isPending: false }),
  useUpdateUserSettings: () => ({ mutateAsync: mockUpdateSettings, isPending: false }),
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
        source: 'planned',
        sort: 0,
        created_at: NOW,
        updated_at: NOW,
      },
    ];
    mockDueCount = 4;
    mockPomodoroMinutes = 25;
    mockTodayLayout = null;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows priorities, due cards banner, default card order, and toggles task done with done_at', async () => {
    mockUpdateTask.mockResolvedValue({});
    renderToday();

    expect(screen.getByText('Finish Python lab')).toBeInTheDocument();
    expect(screen.getByText('Review due: 4 cards')).toBeInTheDocument();

    // Default order: Quick capture -> Top 3 priorities -> Pomodoro (collapsed) -> Review due
    const quickHeading = screen.getByRole('heading', { name: 'Quick capture' });
    const prioritiesHeading = screen.getByRole('heading', { name: 'Top 3 priorities' });
    const pomodoroToggle = screen.getByRole('button', { name: /Pomodoro/i });
    const reviewHeading = screen.getByText('Review due: 4 cards');

    expect(
      quickHeading.compareDocumentPosition(prioritiesHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      prioritiesHeading.compareDocumentPosition(pomodoroToggle) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      pomodoroToggle.compareDocumentPosition(reviewHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(pomodoroToggle).toHaveAttribute('aria-expanded', 'false');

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

  it('captures already-done and to-do quick items, handles undo, and preserves text on save error', async () => {
    mockCreateTask.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('Network error'));
    mockUpdateTask.mockResolvedValue({});
    const today = todayInTimezone('Asia/Kolkata');

    renderToday();

    // Already done capture
    const input = screen.getByLabelText('What did you do or need to do?');
    fireEvent.change(input, { target: { value: 'Read OWASP guide' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() =>
      expect(mockCreateTask).toHaveBeenCalledWith(
        expect.objectContaining({
          plan_date: today,
          title: 'Read OWASP guide',
          source: 'quick',
          status: 'done',
          done_at: expect.any(String),
        }),
      ),
    );
    expect(input).toHaveValue('');

    // Save error keeps typed text and shows toast
    fireEvent.click(screen.getByRole('button', { name: 'To do today' }));
    fireEvent.change(input, { target: { value: 'Practice Nmap flags' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Network error');
    expect(input).toHaveValue('Practice Nmap flags');
  });

  it('renders quick wins with tick, undo, edit, and delete actions', async () => {
    const today = todayInTimezone('Asia/Kolkata');
    mockTasks = [
      ...mockTasks,
      {
        id: 'q1',
        user_id: UID,
        plan_date: today,
        resource_id: null,
        title: 'Quick lab notes',
        planned_start: null,
        planned_minutes: 25,
        status: 'todo',
        done_at: null,
        moved_from: null,
        source: 'quick',
        sort: 1,
        created_at: NOW,
        updated_at: NOW,
      },
    ];
    mockUpdateTask.mockResolvedValue({});
    mockDeleteTask.mockResolvedValue(undefined);

    renderToday();

    expect(screen.getByRole('heading', { name: "Today's wins" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: /Quick lab notes/i }));

    await waitFor(() =>
      expect(mockUpdateTask).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'q1', input: expect.objectContaining({ status: 'done' }) }),
      ),
    );

    const undoBtn = await screen.findByRole('button', { name: 'Undo' });
    fireEvent.click(undoBtn);
    await waitFor(() =>
      expect(mockUpdateTask).toHaveBeenCalledWith({
        id: 'q1',
        input: { status: 'todo', done_at: null },
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit Quick lab notes' }));
    fireEvent.change(screen.getByLabelText('Edit Quick lab notes'), {
      target: { value: 'Quick lab notes v2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save quick item' }));
    await waitFor(() =>
      expect(mockUpdateTask).toHaveBeenCalledWith({
        id: 'q1',
        input: { title: 'Quick lab notes v2' },
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete Quick lab notes' }));
    await waitFor(() => expect(mockDeleteTask).toHaveBeenCalledWith('q1'));
  });

  it('shows evening review banner after 20:00 IST when not reviewed yet', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-07T15:00:00.000Z')); // 20:30 IST
    renderToday();
    expect(screen.getByText('Review your day')).toBeInTheDocument();
  });

  it('supports adjustable 45m Pomodoro persisted in settings and logs 45m when complete', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-07T04:00:00.000Z'));
    mockCreateSession.mockResolvedValue({});
    mockUpdateSettings.mockResolvedValue({});

    renderToday();

    // Expand Pomodoro card and select 45m
    fireEvent.click(screen.getByRole('button', { name: /Pomodoro/i }));
    fireEvent.click(screen.getByRole('button', { name: '45m' }));
    expect(mockUpdateSettings).toHaveBeenCalledWith({ pomodoro_minutes: 45 });
    expect(screen.getByText('Focus 45m')).toBeInTheDocument();
    expect(screen.getByText('45:00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByRole('button', { name: '45m' })).toBeDisabled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(45 * 60_000 + 1000);
    });

    expect(mockCreateSession).toHaveBeenCalledWith(
      expect.objectContaining({
        minutes: 45,
        kind: 'pomodoro',
      }),
    );
  });

  it('keeps local 45m Pomodoro choice and shows error toast if saving to user_settings fails', async () => {
    mockUpdateSettings.mockRejectedValueOnce(new Error('Database update needed: run 003'));
    renderToday();

    fireEvent.click(screen.getByRole('button', { name: /Pomodoro/i }));
    fireEvent.click(screen.getByRole('button', { name: '45m' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Database update needed: run 003');
    expect(screen.getByText('Focus 45m')).toBeInTheDocument();
    expect(screen.getByText('45:00')).toBeInTheDocument();
  });

  it('logs manual study minutes from the expanded Pomodoro sheet', async () => {
    mockCreateSession.mockResolvedValue({});
    renderToday();

    fireEvent.click(screen.getByRole('button', { name: /Pomodoro/i }));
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

  it('respects hidden and reordered cards from today_layout', () => {
    mockTodayLayout = [
      { id: 'review_due', visible: true },
      { id: 'pomodoro', visible: false },
      { id: 'priorities', visible: true },
      { id: 'quick_capture', visible: true },
    ];

    renderToday();

    expect(screen.queryByRole('button', { name: /Pomodoro/i })).not.toBeInTheDocument();
    const reviewHeading = screen.getByText('Review due: 4 cards');
    const quickHeading = screen.getByRole('heading', { name: 'Quick capture' });
    expect(
      reviewHeading.compareDocumentPosition(quickHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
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

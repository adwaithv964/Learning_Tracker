import { render, screen } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { todayInTimezone } from '../../lib/date';
import { AuthContext, type AuthContextValue } from '../auth/authContext';
import { DailyPrintPage } from './DailyPrintPage';
import { MonthlyPrintPage } from './MonthlyPrintPage';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';
const TODAY = todayInTimezone('Asia/Kolkata');

vi.mock('../../lib/db', () => ({
  useUserSettings: () => ({ data: { timezone: 'Asia/Kolkata' } }),
  useDailyPlan: () => ({
    data: {
      priorities: ['Finish SQLi lab'],
      energy: 4,
      focus: 5,
      learned: 'Learned union queries',
      own_words: 'Match column counts',
      doubts: 'Check blind timing',
    },
    isLoading: false,
  }),
  useTasksByDate: () => ({
    data: [
      {
        id: 't1',
        title: 'PortSwigger Lab 1',
        planned_start: '09:00:00',
        planned_minutes: 25,
        status: 'done',
      },
    ],
    isLoading: false,
  }),
  useSessionsByDate: () => ({ data: [{ id: 's1', minutes: 25, kind: 'pomodoro' }] }),
  useHabits: () => ({
    data: [
      { id: 'h1', user_id: UID, name: 'Python 25 min', sort: 0, archived: false, updated_at: NOW },
    ],
    isLoading: false,
  }),
  useHabitLogsRange: () => ({
    data: [{ habit_id: 'h1', user_id: UID, log_date: TODAY, done: true, updated_at: NOW }],
  }),
}));

function renderPage(ui: React.ReactElement) {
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
      <MemoryRouter>{ui}</MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('Print views', () => {
  it('renders Daily tracker A4 print template with plan, habits, and review fields', () => {
    renderPage(<DailyPrintPage />);
    expect(screen.getByRole('heading', { name: 'Daily tracker' })).toBeInTheDocument();
    expect(screen.getByText('Finish SQLi lab')).toBeInTheDocument();
    expect(screen.getByText('Learned union queries')).toBeInTheDocument();
    expect(screen.getByText('Habit score today: 10 / 10')).toBeInTheDocument();
  });

  it('renders Monthly Habit Tracker A4 print template with habit grid and Score Graph', () => {
    renderPage(<MonthlyPrintPage />);
    expect(screen.getByRole('heading', { name: 'Monthly Habit Tracker' })).toBeInTheDocument();
    expect(screen.getByText('Python 25 min')).toBeInTheDocument();
    expect(screen.getByText('Score Graph')).toBeInTheDocument();
  });
});

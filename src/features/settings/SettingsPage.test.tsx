import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Habit, UserSettings } from '../../lib/db';
import { AuthContext, type AuthContextValue } from '../auth/authContext';
import { SettingsPage } from './SettingsPage';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';

const mockUpdateSettings = vi.fn();
const mockCreateHabit = vi.fn();
const mockCreateHabitsBulk = vi.fn();
const mockUpdateHabit = vi.fn();
const mockFetchAll = vi.fn();
const mockDeleteAll = vi.fn();
const mockSignOut = vi.fn();

const SETTINGS: UserSettings = {
  user_id: UID,
  theme: 'light',
  timezone: 'Asia/Kolkata',
  max_active: 2,
  plan_reminder: '21:30:00',
  review_reminder: '21:00:00',
  daily_card_limit: 20,
  created_at: NOW,
  updated_at: NOW,
};

let mockHabits: Habit[] = [];

vi.mock('../../lib/db', () => ({
  useUserSettings: () => ({ data: SETTINGS, isLoading: false, isError: false, refetch: vi.fn() }),
  useUpdateUserSettings: () => ({ mutateAsync: mockUpdateSettings, isPending: false }),
  useHabits: () => ({ data: mockHabits, isLoading: false, isError: false }),
  useCreateHabit: () => ({ mutateAsync: mockCreateHabit, isPending: false }),
  useCreateHabitsBulk: () => ({ mutateAsync: mockCreateHabitsBulk, isPending: false }),
  useUpdateHabit: () => ({ mutateAsync: mockUpdateHabit, isPending: false }),
  fetchAllUserData: (...args: unknown[]) => mockFetchAll(...args),
  deleteAllUserData: (...args: unknown[]) => mockDeleteAll(...args),
}));

vi.mock('../../lib/logic/export', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../lib/logic/export')>();
  return {
    ...actual,
    triggerFileDownload: vi.fn(),
  };
});

function renderSettings() {
  const auth: AuthContextValue = {
    session: null,
    user: { id: UID, email: 'learner@example.com' } as User,
    loading: false,
    configured: true,
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: mockSignOut,
  };
  render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('SettingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSignOut.mockResolvedValue({ error: null });
    mockHabits = [
      { id: 'h1', user_id: UID, name: 'Python 25 min', sort: 0, archived: false, updated_at: NOW },
    ];
  });

  it('saves updated preferences including theme and max active', async () => {
    mockUpdateSettings.mockResolvedValue(SETTINGS);
    renderSettings();

    fireEvent.change(screen.getByLabelText('Max active resources'), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save preferences' }));

    await waitFor(() =>
      expect(mockUpdateSettings).toHaveBeenCalledWith(
        expect.objectContaining({ max_active: 3, timezone: 'Asia/Kolkata' }),
      ),
    );
  });

  it('adds and archives habits', async () => {
    mockCreateHabit.mockResolvedValue({});
    mockUpdateHabit.mockResolvedValue({});
    renderSettings();

    fireEvent.change(screen.getByLabelText('Add habit'), { target: { value: 'Read 10 pages' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    await waitFor(() =>
      expect(mockCreateHabit).toHaveBeenCalledWith({ name: 'Read 10 pages', sort: 1 }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Archive Python 25 min' }));
    await waitFor(() =>
      expect(mockUpdateHabit).toHaveBeenCalledWith({ id: 'h1', input: { archived: true } }),
    );
  });

  it('loads common habits when habits list is empty and links to About guide', async () => {
    mockHabits = [];
    mockCreateHabitsBulk.mockResolvedValue([]);
    renderSettings();

    fireEvent.click(screen.getByRole('button', { name: 'Load common habits' }));
    await waitFor(() => expect(mockCreateHabitsBulk).toHaveBeenCalledTimes(1));
    expect(mockCreateHabitsBulk.mock.calls[0]?.[0]).toHaveLength(8);

    const guideLink = screen.getByRole('link', { name: 'About & guide' });
    expect(guideLink).toHaveAttribute('href', '/about');
    expect(guideLink.closest('div')).toHaveClass('lg:hidden');
  });

  it('exports JSON and deletes user data with confirmation', async () => {
    mockFetchAll.mockResolvedValue({
      settings: SETTINGS,
      resources: [],
      resourceSteps: [],
      dailyPlans: [],
      tasks: [],
      studySessions: [],
      reviewCards: [],
      reviewLogs: [],
      habits: mockHabits,
      habitLogs: [],
    });
    mockDeleteAll.mockResolvedValue(undefined);

    renderSettings();
    fireEvent.click(screen.getByRole('button', { name: 'Export JSON' }));
    await waitFor(() => expect(mockFetchAll).toHaveBeenCalledWith(UID));

    fireEvent.click(screen.getByRole('button', { name: 'Delete my data' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete everything' }));
    await waitFor(() => expect(mockDeleteAll).toHaveBeenCalledWith(UID));
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });
});

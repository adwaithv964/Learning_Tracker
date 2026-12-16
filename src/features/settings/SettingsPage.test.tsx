import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Habit, UserSettings } from '../../lib/db';
import type { PushPermissionState } from '../../lib/push';
import { AuthContext, type AuthContextValue } from '../auth/authContext';
import { SettingsPage } from './SettingsPage';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';

const mockUpdateSettings = vi.fn();
const mockUpsertPushSub = vi.fn();
const mockDeletePushSub = vi.fn();
const mockCreateHabit = vi.fn();
const mockCreateHabitsBulk = vi.fn();
const mockUpdateHabit = vi.fn();
const mockFetchAll = vi.fn();
const mockDeleteAll = vi.fn();
const mockSignOut = vi.fn();

const mockPushLib = {
  getVapidPublicKey: vi.fn(() => 'BEl6TestVapidKey'),
  isIosBrowser: vi.fn(() => false),
  isStandalonePwa: vi.fn(() => false),
  getNotificationPermissionState: vi.fn((): PushPermissionState => 'default'),
  getBrowserPushEndpoint: vi.fn().mockResolvedValue(null),
  subscribeBrowserPush: vi.fn(),
  unsubscribeBrowserPush: vi.fn(),
  sendTestPushNotification: vi.fn(),
};

vi.mock('../../lib/push', () => ({
  getVapidPublicKey: () => mockPushLib.getVapidPublicKey(),
  isIosBrowser: () => mockPushLib.isIosBrowser(),
  isStandalonePwa: () => mockPushLib.isStandalonePwa(),
  getNotificationPermissionState: () => mockPushLib.getNotificationPermissionState(),
  getBrowserPushEndpoint: () => mockPushLib.getBrowserPushEndpoint(),
  subscribeBrowserPush: (...args: unknown[]) => mockPushLib.subscribeBrowserPush(...args),
  unsubscribeBrowserPush: () => mockPushLib.unsubscribeBrowserPush(),
  sendTestPushNotification: () => mockPushLib.sendTestPushNotification(),
}));

const SETTINGS: UserSettings = {
  user_id: UID,
  theme: 'light',
  timezone: 'Asia/Kolkata',
  max_active: 2,
  plan_reminder: '21:30:00',
  review_reminder: '21:00:00',
  daily_card_limit: 20,
  pomodoro_minutes: 25,
  today_layout: null,
  created_at: NOW,
  updated_at: NOW,
};

let mockHabits: Habit[] = [];
let mockPushSubs: Array<{ id: string; user_id: string; endpoint: string; keys: Record<string, unknown>; created_at: string; updated_at: string }> = [];

vi.mock('../../lib/db', () => ({
  useUserSettings: () => ({ data: SETTINGS, isLoading: false, isError: false, refetch: vi.fn() }),
  useUpdateUserSettings: () => ({ mutateAsync: mockUpdateSettings, isPending: false }),
  usePushSubscriptions: () => ({ data: mockPushSubs, isLoading: false, isError: false }),
  useUpsertPushSubscription: () => ({ mutateAsync: mockUpsertPushSub, isPending: false }),
  useDeletePushSubscriptionByEndpoint: () => ({ mutateAsync: mockDeletePushSub, isPending: false }),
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
    mockPushLib.getVapidPublicKey.mockReturnValue('BEl6TestVapidKey');
    mockPushLib.isIosBrowser.mockReturnValue(false);
    mockPushLib.isStandalonePwa.mockReturnValue(false);
    mockPushLib.getNotificationPermissionState.mockReturnValue('default');
    mockPushLib.getBrowserPushEndpoint.mockResolvedValue(null);
    mockPushSubs = [];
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

  it('enables push reminders, saves reminder times, sends test notification, and unsubscribes', async () => {
    mockPushLib.subscribeBrowserPush.mockResolvedValue({
      permission: 'granted',
      subscription: {
        endpoint: 'https://push.example/sub-1',
        keys: { p256dh: 'k1', auth: 'k2' },
      },
    });
    mockUpsertPushSub.mockResolvedValue({});
    mockUpdateSettings.mockResolvedValue(SETTINGS);
    mockPushLib.sendTestPushNotification.mockResolvedValue(undefined);
    mockPushLib.unsubscribeBrowserPush.mockResolvedValue('https://push.example/sub-1');
    mockDeletePushSub.mockResolvedValue(undefined);

    renderSettings();

    fireEvent.click(screen.getByRole('button', { name: 'Enable reminders' }));
    await waitFor(() =>
      expect(mockUpsertPushSub).toHaveBeenCalledWith({
        endpoint: 'https://push.example/sub-1',
        keys: { p256dh: 'k1', auth: 'k2' },
      }),
    );

    fireEvent.change(screen.getByLabelText('Review today reminder'), {
      target: { value: '20:45' },
    });
    fireEvent.change(screen.getByLabelText('Plan tomorrow reminder'), {
      target: { value: '21:15' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save reminder times' }));
    await waitFor(() =>
      expect(mockUpdateSettings).toHaveBeenCalledWith({
        review_reminder: '20:45:00',
        plan_reminder: '21:15:00',
      }),
    );

    // Simulate active subscription from DB so Disable and Send test buttons enable
    mockPushSubs = [
      {
        id: 'sub-1',
        user_id: UID,
        endpoint: 'https://push.example/sub-1',
        keys: { p256dh: 'k1', auth: 'k2' },
        created_at: NOW,
        updated_at: NOW,
      },
    ];
    mockPushLib.getNotificationPermissionState.mockReturnValue('granted');
    mockPushLib.getBrowserPushEndpoint.mockResolvedValue('https://push.example/sub-1');
    renderSettings();

    await waitFor(() =>
      expect(screen.getAllByRole('button', { name: 'Send test notification' })[1]).toBeEnabled(),
    );
    fireEvent.click(screen.getAllByRole('button', { name: 'Send test notification' })[1]);
    await waitFor(() => expect(mockPushLib.sendTestPushNotification).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole('button', { name: 'Disable reminders' }));
    await waitFor(() =>
      expect(mockDeletePushSub).toHaveBeenCalledWith('https://push.example/sub-1'),
    );
  });

  it('shows, hides, reorders, and resets Today page cards in Settings', async () => {
    mockUpdateSettings.mockResolvedValue(SETTINGS);
    renderSettings();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Pomodoro' }));
    await waitFor(() =>
      expect(mockUpdateSettings).toHaveBeenCalledWith({
        today_layout: [
          { id: 'quick_capture', visible: true },
          { id: 'priorities', visible: true },
          { id: 'pomodoro', visible: false },
          { id: 'review_due', visible: true },
        ],
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Move Pomodoro up' }));
    await waitFor(() =>
      expect(mockUpdateSettings).toHaveBeenCalledWith({
        today_layout: [
          { id: 'quick_capture', visible: true },
          { id: 'pomodoro', visible: true },
          { id: 'priorities', visible: true },
          { id: 'review_due', visible: true },
        ],
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() =>
      expect(mockUpdateSettings).toHaveBeenCalledWith({
        today_layout: [
          { id: 'quick_capture', visible: true },
          { id: 'priorities', visible: true },
          { id: 'pomodoro', visible: true },
          { id: 'review_due', visible: true },
        ],
      }),
    );
  });

  it('shows iPhone Home Screen instruction when push is unsupported on iOS Safari', () => {
    mockPushLib.getNotificationPermissionState.mockReturnValue('unsupported');
    mockPushLib.isIosBrowser.mockReturnValue(true);
    mockPushLib.isStandalonePwa.mockReturnValue(false);

    renderSettings();

    expect(
      screen.getByText(/On iPhone or iPad, add LearnFlow to your Home Screen first/i),
    ).toBeInTheDocument();
  });
});

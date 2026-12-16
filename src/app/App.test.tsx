import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { User } from '@supabase/supabase-js';
import { MemoryRouter } from 'react-router-dom';
import { QueryProvider } from './QueryProvider';
import { AppRoutes } from './routes';
import { AuthContext, type AuthContextValue } from '../features/auth/authContext';
import { THEME_STORAGE_KEY } from '../lib/theme';

const mockUpdateSettings = vi.fn().mockResolvedValue({});

vi.mock('../lib/db', () => ({
  useUserSettings: () => ({
    data: {
      user_id: '11111111-1111-4111-8111-111111111111',
      theme: 'light',
      timezone: 'Asia/Kolkata',
      max_active: 2,
      plan_reminder: null,
      review_reminder: null,
      daily_card_limit: 20,
      pomodoro_minutes: 25,
      today_layout: null,
      created_at: '2026-12-07T00:00:00Z',
      updated_at: '2026-12-07T00:00:00Z',
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useUpdateUserSettings: () => ({ mutateAsync: mockUpdateSettings, isPending: false }),
  usePushSubscriptions: () => ({ data: [], isLoading: false, isError: false }),
  useUpsertPushSubscription: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useDeletePushSubscriptionByEndpoint: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useHabits: () => ({ data: [], isLoading: false, isError: false }),
  useCreateHabit: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useCreateHabitsBulk: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateHabit: () => ({ mutateAsync: vi.fn(), isPending: false }),
  fetchAllUserData: vi.fn(),
  deleteAllUserData: vi.fn(),
  useDailyPlan: () => ({ data: null, isLoading: false, isError: false }),
  useTasksByDate: () => ({ data: [], isLoading: false, isError: false, refetch: vi.fn() }),
  useSessionsByDate: () => ({ data: [] }),
  useDueCards: () => ({ data: [] }),
  useResources: () => ({ data: [] }),
  useDailyStats: () => ({ data: [] }),
  useCreateTask: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateTask: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useDeleteTask: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useCreateStudySession: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

const MOCK_USER = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'learner@example.com',
} as User;

function renderWithAuth(overrides: Partial<AuthContextValue> = {}, initialPath = '/') {
  const ctx: AuthContextValue = {
    session: null,
    user: MOCK_USER,
    loading: false,
    configured: true,
    signIn: vi.fn().mockResolvedValue({ error: null }),
    signUp: vi.fn().mockResolvedValue({ error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    ...overrides,
  };

  render(
    <QueryProvider>
      <AuthContext.Provider value={ctx}>
        <MemoryRouter initialEntries={[initialPath]}>
          <AppRoutes />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryProvider>,
  );
  return ctx;
}

describe('App routing and shell', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('redirects unauthenticated users to /login', () => {
    renderWithAuth({ user: null }, '/today');
    expect(screen.getByRole('heading', { name: 'LearnFlow' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('renders mobile and desktop navigation landmarks for authenticated users', () => {
    renderWithAuth();
    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument();

    const mobileNav = screen.getByRole('navigation', { name: 'Mobile navigation' });
    const sidebarNav = screen.getByRole('navigation', { name: 'Sidebar navigation' });

    for (const label of ['Today', 'Plan', 'Resources', 'Review', 'Stats']) {
      expect(within(mobileNav).getByRole('link', { name: label })).toBeInTheDocument();
      expect(within(sidebarNav).getByRole('link', { name: label })).toBeInTheDocument();
    }
  });

  it('navigates to Settings and triggers sign out', async () => {
    const ctx = renderWithAuth();
    fireEvent.click(screen.getAllByRole('link', { name: 'Settings' })[0]);
    expect(screen.getByText('learner@example.com')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await waitFor(() => expect(ctx.signOut).toHaveBeenCalledTimes(1));
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();
  });

  it('toggles dark mode and persists it in localStorage and user settings', async () => {
    renderWithAuth();
    const toggle = screen.getAllByRole('button', { name: 'Switch to dark theme' })[0];
    fireEvent.click(toggle);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    await waitFor(() => expect(mockUpdateSettings).toHaveBeenCalledWith({ theme: 'dark' }));
  });

  it('renders /about even when signed out with a Sign in action', () => {
    renderWithAuth({ user: null }, '/about');
    expect(screen.getByRole('heading', { name: 'What is LearnFlow?' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Sign in' })[0]).toHaveAttribute('href', '/login');
  });

  it('renders the dev UI showcase at /dev/ui in dev mode', () => {
    renderWithAuth({ user: null }, '/dev/ui');
    expect(screen.getByRole('heading', { name: 'UI Kit Showcase' })).toBeInTheDocument();
  });

  it('navigates to About & guide from Today and sidebar and opens hash targets', () => {
    renderWithAuth();
    const sidebarNav = screen.getByRole('navigation', { name: 'Sidebar navigation' });
    const sidebarContainer = sidebarNav.parentElement!;
    const sidebarAboutLinks = within(sidebarContainer).getAllByRole('link', {
      name: 'About & guide',
    });
    expect(sidebarAboutLinks).toHaveLength(1);
    expect(sidebarAboutLinks[0]).toHaveAttribute('href', '/about');

    const aboutLinks = screen.getAllByRole('link', { name: 'About & guide' });
    fireEvent.click(aboutLinks[aboutLinks.length - 1]);
    expect(screen.getByRole('heading', { name: 'What is LearnFlow?' })).toBeInTheDocument();
  });
});

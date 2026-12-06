import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthContextValue } from '../auth/authContext';
import type { Resource, ResourceStep, StudySession } from '../../lib/db';
import { ResourcesPage } from './ResourcesPage';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';

const mockCreateBulk = vi.fn();
const mockCreateResource = vi.fn();
const mockUpdateResource = vi.fn();
const mockDeleteResource = vi.fn();
const mockCreateStep = vi.fn();
const mockUpdateStep = vi.fn();
const mockDeleteStep = vi.fn();

let mockResources: Resource[] = [];
let mockSteps: ResourceStep[] = [];
let mockSessions: StudySession[] = [];

vi.mock('../../lib/db', () => ({
  useUserSettings: () => ({ data: { max_active: 2, timezone: 'Asia/Kolkata' } }),
  useResources: () => ({ data: mockResources, isLoading: false, isError: false, refetch: vi.fn() }),
  useResourceSteps: () => ({ data: mockSteps }),
  useAllStudySessions: () => ({ data: mockSessions }),
  useCreateResource: () => ({ mutateAsync: mockCreateResource, isPending: false }),
  useCreateResourcesBulk: () => ({ mutateAsync: mockCreateBulk, isPending: false }),
  useUpdateResource: () => ({ mutateAsync: mockUpdateResource, isPending: false }),
  useDeleteResource: () => ({ mutateAsync: mockDeleteResource, isPending: false }),
  useCreateResourceStep: () => ({ mutateAsync: mockCreateStep, isPending: false }),
  useUpdateResourceStep: () => ({ mutateAsync: mockUpdateStep, isPending: false }),
  useDeleteResourceStep: () => ({ mutateAsync: mockDeleteStep, isPending: false }),
}));

function renderPage() {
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
      <ResourcesPage />
    </AuthContext.Provider>,
  );
}

describe('ResourcesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    mockResources = [];
    mockSteps = [];
    mockSessions = [];
  });

  it('offers starter seed import once on first run', async () => {
    mockCreateBulk.mockResolvedValue([]);
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'Load starter resources' }));
    await waitFor(() => expect(mockCreateBulk).toHaveBeenCalledTimes(1));
    expect(mockCreateBulk.mock.calls[0]?.[0]).toHaveLength(25);
    expect(window.localStorage.getItem(`learnflow-seed-imported:${UID}`)).toBe('true');
  });

  it('shows friendly toast when DB rejects a 3rd active resource', async () => {
    mockResources = [
      {
        id: 'r1',
        user_id: UID,
        title: 'Python Course',
        category: 'python',
        provider: 'Cisco',
        url: null,
        phase: 1,
        status: 'todo',
        notes: null,
        sort: 0,
        done_at: null,
        created_at: NOW,
        updated_at: NOW,
      },
    ];
    mockUpdateResource.mockRejectedValue(
      new Error('Active limit reached (2). Pause or finish one first.'),
    );

    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Active' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Active limit reached (2). Pause or finish an active resource first.',
    );
  });

  it('opens detail sheet showing minutes studied and toggles checklist steps', async () => {
    mockResources = [
      {
        id: 'r1',
        user_id: UID,
        title: 'PortSwigger Labs',
        category: 'web-sec',
        provider: 'PortSwigger',
        url: 'https://portswigger.net/web-security',
        phase: 1,
        status: 'active',
        notes: 'Start with SQLi',
        sort: 0,
        done_at: null,
        created_at: NOW,
        updated_at: NOW,
      },
    ];
    mockSteps = [
      {
        id: 's1',
        user_id: UID,
        resource_id: 'r1',
        title: 'SQLi Lab 1',
        done: false,
        sort: 0,
        updated_at: NOW,
      },
    ];
    mockSessions = [
      {
        id: 'ss1',
        user_id: UID,
        resource_id: 'r1',
        task_id: null,
        session_date: '2026-12-07',
        minutes: 50,
        kind: 'pomodoro',
        created_at: NOW,
        updated_at: NOW,
      },
    ];
    mockUpdateStep.mockResolvedValue({});

    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /^PortSwigger Labs/i }));

    expect(screen.getByText('50 min studied')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open resource link/i })).toHaveAttribute(
      'href',
      'https://portswigger.net/web-security',
    );

    fireEvent.click(screen.getByRole('checkbox', { name: 'SQLi Lab 1' }));
    await waitFor(() =>
      expect(mockUpdateStep).toHaveBeenCalledWith({ id: 's1', input: { done: true } }),
    );
  });
});

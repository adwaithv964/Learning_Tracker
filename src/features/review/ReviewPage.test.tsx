import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { todayInTimezone } from '../../lib/date';
import type { ReviewCard } from '../../lib/db';
import { AuthContext, type AuthContextValue } from '../auth/authContext';
import { ReviewPage } from './ReviewPage';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';
const TODAY = todayInTimezone('Asia/Kolkata');

const mockRecordReview = vi.fn();
const mockCreateCards = vi.fn();
const mockDeleteCard = vi.fn();
let mockDueCards: ReviewCard[] = [];
let mockAllCards: ReviewCard[] = [];

vi.mock('../../lib/db', () => ({
  useUserSettings: () => ({ data: { timezone: 'Asia/Kolkata', daily_card_limit: 20 } }),
  useDueCards: () => ({ data: mockDueCards, isLoading: false, isError: false, refetch: vi.fn() }),
  useAllCards: () => ({ data: mockAllCards, isLoading: false, isError: false }),
  useResources: () => ({ data: [] }),
  useRecordCardReview: () => ({ mutateAsync: mockRecordReview, isPending: false }),
  useCreateReviewCards: () => ({ mutateAsync: mockCreateCards, isPending: false }),
  useDeleteReviewCard: () => ({ mutateAsync: mockDeleteCard, isPending: false }),
}));

function renderReviewPage() {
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
      <ReviewPage />
    </AuthContext.Provider>,
  );
}

describe('ReviewPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const card: ReviewCard = {
      id: 'c1',
      user_id: UID,
      resource_id: null,
      front: 'Port 443',
      back: 'HTTPS',
      stage: 1,
      due_date: TODAY,
      last_reviewed: null,
      source_plan_date: null,
      created_at: NOW,
      updated_at: NOW,
    };
    mockDueCards = [card];
    mockAllCards = [card];
  });

  it('reveals back and records got_it review', async () => {
    mockRecordReview.mockResolvedValue({ stage: 2, due_date: '2026-12-10' });
    renderReviewPage();

    expect(screen.getByText('Port 443')).toBeInTheDocument();
    expect(screen.queryByText('HTTPS')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Show answer' }));
    expect(screen.getByText('HTTPS')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Got it (+3d)' }));
    await waitFor(() =>
      expect(mockRecordReview).toHaveBeenCalledWith({
        card: mockDueCards[0],
        result: 'got_it',
        today: TODAY,
      }),
    );
  });

  it('adds a manual card from the sheet', async () => {
    mockCreateCards.mockResolvedValue([]);
    renderReviewPage();

    fireEvent.click(screen.getByRole('button', { name: 'Add card' }));
    fireEvent.change(screen.getByLabelText('Front'), { target: { value: 'CIDR /24' } });
    fireEvent.change(screen.getByLabelText('Back'), { target: { value: '256 addresses' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save card' }));

    await waitFor(() => expect(mockCreateCards).toHaveBeenCalledTimes(1));
    expect(mockCreateCards.mock.calls[0]?.[0]?.[0]).toMatchObject({
      front: 'CIDR /24',
      back: '256 addresses',
      due_date: TODAY,
    });
  });

  it('shows caught-up empty state when no cards are due', () => {
    mockDueCards = [];
    renderReviewPage();
    expect(screen.getByText('No cards due right now. You are all caught up.')).toBeInTheDocument();
  });
});

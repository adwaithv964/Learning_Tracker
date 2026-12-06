import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { IsoDate } from '../../date';
import { dbKeys } from '../queryKeys';
import {
  createReviewCards,
  deleteReviewCard,
  listAllCards,
  listDueCards,
  updateReviewCard,
  type CreateReviewCardInput,
  type UpdateReviewCardInput,
} from '../reviewCards';
import { createReviewLog, listReviewLogsInRange, type CreateReviewLogInput } from '../reviewLogs';
import {
  createStudySession,
  deleteStudySession,
  listAllStudySessions,
  listSessionsByDate,
  listSessionsInRange,
  type CreateStudySessionInput,
} from '../studySessions';

export function useAllStudySessions(userId: string | undefined) {
  return useQuery({
    queryKey: dbKeys.sessionsAll(userId ?? ''),
    queryFn: () => listAllStudySessions(userId!),
    enabled: Boolean(userId),
  });
}

export function useSessionsByDate(userId: string | undefined, sessionDate: IsoDate) {
  return useQuery({
    queryKey: dbKeys.sessionsByDate(userId ?? '', sessionDate),
    queryFn: () => listSessionsByDate(userId!, sessionDate),
    enabled: Boolean(userId),
  });
}

export function useSessionsRange(userId: string | undefined, fromDate: IsoDate, toDate: IsoDate) {
  return useQuery({
    queryKey: dbKeys.sessionsRange(userId ?? '', fromDate, toDate),
    queryFn: () => listSessionsInRange(userId!, fromDate, toDate),
    enabled: Boolean(userId),
  });
}

export function useCreateStudySession(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStudySessionInput) => createStudySession(userId, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['study_sessions', userId] });
      void qc.invalidateQueries({ queryKey: ['v_daily_stats', userId] });
    },
  });
}

export function useDeleteStudySession(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteStudySession(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['study_sessions', userId] });
      void qc.invalidateQueries({ queryKey: ['v_daily_stats', userId] });
    },
  });
}

export function useDueCards(userId: string | undefined, today: IsoDate, limit = 20) {
  return useQuery({
    queryKey: [...dbKeys.dueCards(userId ?? '', today), limit] as const,
    queryFn: () => listDueCards(userId!, today, limit),
    enabled: Boolean(userId),
  });
}

export function useAllCards(userId: string | undefined) {
  return useQuery({
    queryKey: dbKeys.allCards(userId ?? ''),
    queryFn: () => listAllCards(userId!),
    enabled: Boolean(userId),
  });
}

export function useCreateReviewCards(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (inputs: CreateReviewCardInput[]) => createReviewCards(userId, inputs),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['review_cards', userId] }),
  });
}

export function useUpdateReviewCard(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateReviewCardInput }) =>
      updateReviewCard(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['review_cards', userId] }),
  });
}

export function useDeleteReviewCard(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteReviewCard(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['review_cards', userId] }),
  });
}

export function useReviewLogsRange(userId: string | undefined, fromDate: IsoDate, toDate: IsoDate) {
  return useQuery({
    queryKey: dbKeys.reviewLogsRange(userId ?? '', fromDate, toDate),
    queryFn: () => listReviewLogsInRange(userId!, fromDate, toDate),
    enabled: Boolean(userId),
  });
}

export function useCreateReviewLog(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateReviewLogInput) => createReviewLog(userId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['review_logs', userId] }),
  });
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { IsoDate } from '../../date';
import { listDailyStats } from '../dailyStats';
import { listHabitLogsInRange, upsertHabitLog, type UpsertHabitLogInput } from '../habitLogs';
import {
  createHabit,
  createHabitsBulk,
  deleteHabit,
  listHabits,
  updateHabit,
  type CreateHabitInput,
  type UpdateHabitInput,
} from '../habits';
import { dbKeys } from '../queryKeys';

export function useHabits(userId: string | undefined) {
  return useQuery({
    queryKey: dbKeys.habits(userId ?? ''),
    queryFn: () => listHabits(userId!),
    enabled: Boolean(userId),
  });
}

export function useCreateHabit(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateHabitInput) => createHabit(userId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: dbKeys.habits(userId) }),
  });
}

export function useCreateHabitsBulk(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (inputs: CreateHabitInput[]) => createHabitsBulk(userId, inputs),
    onSuccess: () => qc.invalidateQueries({ queryKey: dbKeys.habits(userId) }),
  });
}

export function useUpdateHabit(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateHabitInput }) => updateHabit(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: dbKeys.habits(userId) }),
  });
}

export function useDeleteHabit(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteHabit(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: dbKeys.habits(userId) }),
  });
}

export function useHabitLogsRange(userId: string | undefined, fromDate: IsoDate, toDate: IsoDate) {
  return useQuery({
    queryKey: dbKeys.habitLogsRange(userId ?? '', fromDate, toDate),
    queryFn: () => listHabitLogsInRange(userId!, fromDate, toDate),
    enabled: Boolean(userId),
  });
}

export function useUpsertHabitLog(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertHabitLogInput) => upsertHabitLog(userId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['habit_logs', userId] }),
  });
}

export function useDailyStats(userId: string | undefined, fromDate: IsoDate, toDate: IsoDate) {
  return useQuery({
    queryKey: dbKeys.dailyStats(userId ?? '', fromDate, toDate),
    queryFn: () => listDailyStats(userId!, fromDate, toDate),
    enabled: Boolean(userId),
  });
}

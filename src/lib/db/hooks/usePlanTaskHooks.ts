import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { IsoDate } from '../../date';
import {
  getDailyPlan,
  listDailyPlans,
  upsertDailyPlan,
  type UpsertDailyPlanInput,
} from '../dailyPlans';
import { dbKeys } from '../queryKeys';
import type { CarryOverPlan } from '../../logic/carryover';
import {
  createTask,
  createTasksBulk,
  deleteTask,
  listTasksByDate,
  listTasksInRange,
  markTasksMoved,
  updateTask,
  type CreateTaskInput,
  type UpdateTaskInput,
} from '../tasks';

export function useDailyPlan(userId: string | undefined, planDate: IsoDate) {
  return useQuery({
    queryKey: dbKeys.dailyPlan(userId ?? '', planDate),
    queryFn: () => getDailyPlan(userId!, planDate),
    enabled: Boolean(userId),
  });
}

export function useDailyPlansRange(userId: string | undefined, fromDate: IsoDate, toDate: IsoDate) {
  return useQuery({
    queryKey: dbKeys.dailyPlansRange(userId ?? '', fromDate, toDate),
    queryFn: () => listDailyPlans(userId!, fromDate, toDate),
    enabled: Boolean(userId),
  });
}

export function useUpsertDailyPlan(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertDailyPlanInput) => upsertDailyPlan(userId, input),
    onSuccess: (saved) => {
      qc.setQueryData(dbKeys.dailyPlan(userId, saved.plan_date), saved);
      void qc.invalidateQueries({ queryKey: ['daily_plans', userId] });
    },
  });
}

export function useTasksByDate(userId: string | undefined, planDate: IsoDate) {
  return useQuery({
    queryKey: dbKeys.tasksByDate(userId ?? '', planDate),
    queryFn: () => listTasksByDate(userId!, planDate),
    enabled: Boolean(userId),
  });
}

export function useTasksRange(userId: string | undefined, fromDate: IsoDate, toDate: IsoDate) {
  return useQuery({
    queryKey: dbKeys.tasksRange(userId ?? '', fromDate, toDate),
    queryFn: () => listTasksInRange(userId!, fromDate, toDate),
    enabled: Boolean(userId),
  });
}

export function useCreateTask(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(userId, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['tasks', userId] });
      void qc.invalidateQueries({ queryKey: ['v_daily_stats', userId] });
    },
  });
}

export function useCreateTasksBulk(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (inputs: CreateTaskInput[]) => createTasksBulk(userId, inputs),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', userId] }),
  });
}

export function useUpdateTask(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) => updateTask(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['tasks', userId] });
      void qc.invalidateQueries({ queryKey: ['v_daily_stats', userId] });
    },
  });
}

export function useDeleteTask(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['tasks', userId] });
      void qc.invalidateQueries({ queryKey: ['v_daily_stats', userId] });
    },
  });
}

export function useCarryOverTasks(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (plan: CarryOverPlan) => {
      if (plan.toCreate.length > 0) {
        await createTasksBulk(userId, plan.toCreate);
      }
      if (plan.originalIdsToMarkMoved.length > 0) {
        await markTasksMoved(plan.originalIdsToMarkMoved);
      }
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['tasks', userId] });
      void qc.invalidateQueries({ queryKey: ['v_daily_stats', userId] });
    },
  });
}

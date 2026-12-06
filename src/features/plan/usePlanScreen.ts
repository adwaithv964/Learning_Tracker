import { useEffect, useMemo, useState } from 'react';
import { addDays, todayInTimezone } from '../../lib/date';
import {
  useCarryOverTasks,
  useCreateTask,
  useDailyPlan,
  useDeleteTask,
  useResources,
  useTasksByDate,
  useUpdateTask,
  useUpsertDailyPlan,
  useUserSettings,
  type CreateTaskInput,
  type Task,
} from '../../lib/db';
import { findNonActiveTaskResources, planCarryOver } from '../../lib/logic/carryover';

export function usePlanScreen(userId: string) {
  const settingsQuery = useUserSettings(userId);
  const timezone = settingsQuery.data?.timezone ?? 'Asia/Kolkata';
  const defaultDate = useMemo(() => addDays(todayInTimezone(timezone), 1), [timezone]);
  const [planDate, setPlanDate] = useState(defaultDate);
  const [dateTouched, setDateTouched] = useState(false);

  useEffect(() => {
    if (!dateTouched) setPlanDate(defaultDate);
  }, [defaultDate, dateTouched]);

  const prevDate = useMemo(() => addDays(planDate, -1), [planDate]);
  const planQuery = useDailyPlan(userId, planDate);
  const tasksQuery = useTasksByDate(userId, planDate);
  const prevTasksQuery = useTasksByDate(userId, prevDate);
  const resourcesQuery = useResources(userId);

  const upsertPlan = useUpsertDailyPlan(userId);
  const createTask = useCreateTask(userId);
  const updateTask = useUpdateTask(userId);
  const deleteTask = useDeleteTask(userId);
  const carryOver = useCarryOverTasks(userId);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [pullOpen, setPullOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'danger'; text: string } | null>(
    null,
  );

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);
  const prevTasks = useMemo(() => prevTasksQuery.data ?? [], [prevTasksQuery.data]);
  const resources = useMemo(() => resourcesQuery.data ?? [], [resourcesQuery.data]);
  const resourceMap = useMemo(() => new Map(resources.map((r) => [r.id, r])), [resources]);
  const pendingPrev = useMemo(() => prevTasks.filter((t) => t.status === 'todo'), [prevTasks]);
  const nonActiveWarnings = useMemo(
    () => findNonActiveTaskResources(tasks, resources),
    [tasks, resources],
  );

  const handleSaveTask = async (values: CreateTaskInput, existingId?: string) => {
    setFeedback(null);
    if (existingId) {
      await updateTask.mutateAsync({ id: existingId, input: values });
    } else {
      await createTask.mutateAsync({ ...values, sort: tasks.length });
    }
    setFormOpen(false);
    setEditingTask(null);
  };

  const handlePullConfirm = async (selectedIds: Set<string>) => {
    setFeedback(null);
    const plan = planCarryOver(prevTasks, tasks, planDate, selectedIds);
    await carryOver.mutateAsync(plan);
    setPullOpen(false);
    setFeedback({ tone: 'success', text: `Carried ${plan.toCreate.length} task(s) forward.` });
  };

  return {
    planDate,
    setDate: (next: string) => {
      setDateTouched(true);
      setPlanDate(next);
    },
    prevDate,
    planQuery,
    tasksQuery,
    tasks,
    resources,
    resourceMap,
    pendingPrev,
    nonActiveWarnings,
    formOpen,
    setFormOpen,
    editingTask,
    setEditingTask,
    pullOpen,
    setPullOpen,
    feedback,
    setFeedback,
    upsertPlan,
    deleteTask,
    savingTask: createTask.isPending || updateTask.isPending,
    movingPending: carryOver.isPending,
    handleSaveTask,
    handlePullConfirm,
  };
}

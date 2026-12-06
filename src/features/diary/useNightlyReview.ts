import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addDays, todayInTimezone } from '../../lib/date';
import {
  useCarryOverTasks,
  useDailyPlan,
  useTasksByDate,
  useUpdateTask,
  useUpsertDailyPlan,
  useUserSettings,
  type Task,
} from '../../lib/db';
import { planCarryOver } from '../../lib/logic/carryover';
import type { DiaryDraft } from './DiaryFieldsCard';

const EMPTY_DRAFT: DiaryDraft = { energy: '', focus: '', learned: '', own_words: '', doubts: '' };

export function useNightlyReview(userId: string) {
  const navigate = useNavigate();
  const settingsQuery = useUserSettings(userId);
  const timezone = settingsQuery.data?.timezone ?? 'Asia/Kolkata';
  const today = useMemo(() => todayInTimezone(timezone), [timezone]);
  const tomorrow = useMemo(() => addDays(today, 1), [today]);

  const planQuery = useDailyPlan(userId, today);
  const tasksQuery = useTasksByDate(userId, today);
  const tomorrowTasksQuery = useTasksByDate(userId, tomorrow);

  const updateTask = useUpdateTask(userId);
  const carryOver = useCarryOverTasks(userId);
  const upsertPlan = useUpsertDailyPlan(userId);

  const [draft, setDraft] = useState<DiaryDraft>(EMPTY_DRAFT);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const plan = planQuery.data;
    if (!plan) return;
    setDraft({
      energy: plan.energy ? String(plan.energy) : '',
      focus: plan.focus ? String(plan.focus) : '',
      learned: plan.learned ?? '',
      own_words: plan.own_words ?? '',
      doubts: plan.doubts ?? '',
    });
  }, [planQuery.data]);

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);
  const tomorrowTasks = useMemo(() => tomorrowTasksQuery.data ?? [], [tomorrowTasksQuery.data]);
  const pendingCount = tasks.filter((t) => t.status === 'todo').length;

  const handleCarry = async (selectedIds?: Set<string>) => {
    setErrorMsg(null);
    try {
      const plan = planCarryOver(tasks, tomorrowTasks, tomorrow, selectedIds);
      await carryOver.mutateAsync(plan);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not carry tasks forward.');
    }
  };

  const handleToggleDone = (task: Task) => {
    setErrorMsg(null);
    void updateTask.mutateAsync({
      id: task.id,
      input:
        task.status === 'done'
          ? { status: 'todo', done_at: null }
          : { status: 'done', done_at: new Date().toISOString() },
    });
  };

  const handleSkip = (task: Task) => {
    setErrorMsg(null);
    void updateTask.mutateAsync({ id: task.id, input: { status: 'skipped' } });
  };

  const handleFinish = async () => {
    setErrorMsg(null);
    try {
      await upsertPlan.mutateAsync({
        plan_date: today,
        energy: draft.energy ? Number(draft.energy) : null,
        focus: draft.focus ? Number(draft.focus) : null,
        learned: draft.learned.trim() || null,
        own_words: draft.own_words.trim() || null,
        doubts: draft.doubts.trim() || null,
        reviewed_at: new Date().toISOString(),
      });
      navigate('/plan');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save review.');
    }
  };

  return {
    today,
    planQuery,
    tasksQuery,
    tasks,
    pendingCount,
    draft,
    setDraft,
    errorMsg,
    setErrorMsg,
    isBusy: updateTask.isPending || carryOver.isPending,
    isFinishing: upsertPlan.isPending,
    handleCarry,
    handleToggleDone,
    handleSkip,
    handleFinish,
  };
}

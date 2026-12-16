import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addDays, todayInTimezone } from '../../lib/date';
import {
  useCarryOverTasks,
  useCreateReviewCards,
  useDailyPlan,
  useTasksByDate,
  useUpdateTask,
  useUpsertDailyPlan,
  useUserSettings,
  type Task,
} from '../../lib/db';
import { planCarryOver } from '../../lib/logic/carryover';
import { partitionNightlyTasks } from '../../lib/logic/quickCapture';
import type { CardDraft } from '../../lib/logic/spaced';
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
  const createCards = useCreateReviewCards(userId);

  const [draft, setDraft] = useState<DiaryDraft>(EMPTY_DRAFT);
  const [cardsOpen, setCardsOpen] = useState(false);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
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
  const { reviewTasks, alsoDoneToday } = useMemo(() => partitionNightlyTasks(tasks), [tasks]);
  const tomorrowTasks = useMemo(() => tomorrowTasksQuery.data ?? [], [tomorrowTasksQuery.data]);
  const pendingCount = reviewTasks.filter((t) => t.status === 'todo').length;

  const handleCarry = async (selectedIds?: Set<string>) => {
    setErrorMsg(null);
    try {
      const plan = planCarryOver(tasks, tomorrowTasks, tomorrow, selectedIds);
      await carryOver.mutateAsync(plan);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not carry tasks forward.');
    }
  };

  const handleToggleDone = async (task: Task) => {
    setErrorMsg(null);
    try {
      await updateTask.mutateAsync({
        id: task.id,
        input:
          task.status === 'done'
            ? { status: 'todo', done_at: null }
            : { status: 'done', done_at: new Date().toISOString() },
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update task.');
    }
  };

  const handleSkip = async (task: Task) => {
    setErrorMsg(null);
    try {
      await updateTask.mutateAsync({ id: task.id, input: { status: 'skipped' } });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not skip task.');
    }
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

  const handleSaveCards = async (cards: CardDraft[]) => {
    setErrorMsg(null);
    try {
      await createCards.mutateAsync(
        cards.map((c) => ({
          front: c.front,
          back: c.back,
          due_date: tomorrow,
          source_plan_date: today,
        })),
      );
      setCardsOpen(false);
      setInfoMsg(`Saved ${cards.length} review card(s) for tomorrow.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save review cards.');
    }
  };

  return {
    today,
    planQuery,
    tasksQuery,
    tasks,
    reviewTasks,
    alsoDoneToday,
    pendingCount,
    draft,
    setDraft,
    cardsOpen,
    setCardsOpen,
    infoMsg,
    setInfoMsg,
    errorMsg,
    setErrorMsg,
    isBusy: updateTask.isPending || carryOver.isPending,
    isFinishing: upsertPlan.isPending,
    isSavingCards: createCards.isPending,
    handleCarry,
    handleToggleDone,
    handleSkip,
    handleFinish,
    handleSaveCards,
  };
}

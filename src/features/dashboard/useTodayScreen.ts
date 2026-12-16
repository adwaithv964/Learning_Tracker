import { useEffect, useMemo, useState } from 'react';
import { addDays, todayInTimezone } from '../../lib/date';
import {
  useCreateStudySession,
  useCreateTask,
  useDailyPlan,
  useDailyStats,
  useDeleteTask,
  useDueCards,
  useResources,
  useSessionsByDate,
  useTasksByDate,
  useUpdateTask,
  useUpdateUserSettings,
  useUserSettings,
  type CreateStudySessionInput,
  type Task,
} from '../../lib/db';
import { clampPomodoroMinutes, isEveningReviewWindow } from '../../lib/logic/pomodoro';
import { partitionTodayTasks } from '../../lib/logic/quickCapture';
import { computeStreak } from '../../lib/logic/streak';
import { resolveTodayLayout } from '../../lib/logic/todayLayout';
import {
  dismissWelcome,
  hasDismissedWelcome,
  isFirstRunEmptyWorkspace,
} from '../../lib/logic/welcome';
import type { QuickCapturePayload } from './QuickCaptureCard';

export interface TodayFeedback {
  tone: 'success' | 'danger';
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function useTodayScreen(userId: string) {
  const settingsQuery = useUserSettings(userId);
  const timezone = settingsQuery.data?.timezone ?? 'Asia/Kolkata';
  const cardLimit = settingsQuery.data?.daily_card_limit ?? 20;
  const pomodoroMinutes =
    settingsQuery.data?.pomodoro_minutes !== undefined
      ? clampPomodoroMinutes(settingsQuery.data.pomodoro_minutes)
      : undefined;
  const todayLayout = useMemo(
    () => resolveTodayLayout(settingsQuery.data?.today_layout),
    [settingsQuery.data?.today_layout],
  );
  const today = useMemo(() => todayInTimezone(timezone), [timezone]);
  const statsFrom = useMemo(() => addDays(today, -365), [today]);

  const planQuery = useDailyPlan(userId, today);
  const tasksQuery = useTasksByDate(userId, today);
  const sessionsQuery = useSessionsByDate(userId, today);
  const dueCardsQuery = useDueCards(userId, today, cardLimit);
  const resourcesQuery = useResources(userId);
  const statsQuery = useDailyStats(userId, statsFrom, today);

  const createTask = useCreateTask(userId);
  const updateTask = useUpdateTask(userId);
  const deleteTask = useDeleteTask(userId);
  const createSession = useCreateStudySession(userId);
  const updateSettings = useUpdateUserSettings(userId);

  const [feedback, setFeedback] = useState<TodayFeedback | null>(null);
  const [welcomeDismissed, setWelcomeDismissed] = useState(() => hasDismissedWelcome(userId));

  useEffect(() => {
    setWelcomeDismissed(hasDismissedWelcome(userId));
  }, [userId]);

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);
  const { plannedTasks, quickTasks } = useMemo(() => partitionTodayTasks(tasks), [tasks]);
  const sessions = useMemo(() => sessionsQuery.data ?? [], [sessionsQuery.data]);
  const resources = useMemo(() => resourcesQuery.data ?? [], [resourcesQuery.data]);
  const todayMinutes = useMemo(() => sessions.reduce((sum, s) => sum + s.minutes, 0), [sessions]);
  const dueCount = dueCardsQuery.data?.length ?? 0;
  const streak = useMemo(
    () => computeStreak(statsQuery.data ?? [], today),
    [statsQuery.data, today],
  );

  const showEveningBanner = isEveningReviewWindow(timezone) && !planQuery.data?.reviewed_at;
  const allLoaded =
    !planQuery.isLoading &&
    !tasksQuery.isLoading &&
    !resourcesQuery.isLoading &&
    !statsQuery.isLoading &&
    !dueCardsQuery.isLoading;
  const showWelcomeCard =
    allLoaded &&
    !welcomeDismissed &&
    isFirstRunEmptyWorkspace({
      hasPlan: Boolean(planQuery.data),
      taskCount: tasks.length,
      resourceCount: resources.length,
      statsCount: statsQuery.data?.length ?? 0,
      dueCount,
      todayMinutes,
    });

  const handleDismissWelcome = () => {
    dismissWelcome(userId);
    setWelcomeDismissed(true);
  };

  const revertTaskToTodo = async (taskId: string) => {
    setFeedback(null);
    try {
      await updateTask.mutateAsync({
        id: taskId,
        input: { status: 'todo', done_at: null },
      });
    } catch (err) {
      setFeedback({
        tone: 'danger',
        text: err instanceof Error ? err.message : 'Could not undo task.',
      });
    }
  };

  const toggleTaskDone = async (task: Task) => {
    setFeedback(null);
    try {
      const nextDone = task.status !== 'done';
      await updateTask.mutateAsync({
        id: task.id,
        input: {
          status: nextDone ? 'done' : 'todo',
          done_at: nextDone ? new Date().toISOString() : null,
        },
      });
      if (nextDone && task.source === 'quick') {
        setFeedback({
          tone: 'success',
          text: `Marked "${task.title}" done.`,
          actionLabel: 'Undo',
          onAction: () => void revertTaskToTodo(task.id),
        });
      }
    } catch (err) {
      setFeedback({
        tone: 'danger',
        text: err instanceof Error ? err.message : 'Could not update task.',
      });
    }
  };

  const addQuickTask = async (payload: QuickCapturePayload): Promise<boolean> => {
    setFeedback(null);
    try {
      const isDone = payload.mode === 'done';
      await createTask.mutateAsync({
        plan_date: today,
        title: payload.title,
        resource_id: payload.resource_id,
        planned_minutes: payload.planned_minutes,
        status: isDone ? 'done' : 'todo',
        done_at: isDone ? new Date().toISOString() : null,
        source: 'quick',
        sort: tasks.length,
      });
      return true;
    } catch (err) {
      setFeedback({
        tone: 'danger',
        text: err instanceof Error ? err.message : 'Could not save quick item.',
      });
      return false;
    }
  };

  const editQuickTask = async (id: string, title: string): Promise<boolean> => {
    setFeedback(null);
    try {
      await updateTask.mutateAsync({ id, input: { title } });
      return true;
    } catch (err) {
      setFeedback({
        tone: 'danger',
        text: err instanceof Error ? err.message : 'Could not update quick item.',
      });
      return false;
    }
  };

  const deleteQuickTask = async (id: string): Promise<void> => {
    setFeedback(null);
    try {
      await deleteTask.mutateAsync(id);
    } catch (err) {
      setFeedback({
        tone: 'danger',
        text: err instanceof Error ? err.message : 'Could not delete quick item.',
      });
    }
  };

  const changePomodoroMinutes = async (minutes: number): Promise<void> => {
    setFeedback(null);
    try {
      await updateSettings.mutateAsync({ pomodoro_minutes: minutes });
    } catch (err) {
      setFeedback({
        tone: 'danger',
        text: err instanceof Error ? err.message : 'Could not save Pomodoro length.',
      });
    }
  };

  const logSession = async (input: Omit<CreateStudySessionInput, 'session_date'>) => {
    setFeedback(null);
    try {
      await createSession.mutateAsync({ ...input, session_date: today });
      setFeedback({
        tone: 'success',
        text: `Logged ${input.minutes} min (${input.kind}).`,
      });
    } catch (err) {
      setFeedback({
        tone: 'danger',
        text: err instanceof Error ? err.message : 'Could not log study session.',
      });
    }
  };

  return {
    today,
    planQuery,
    tasksQuery,
    tasks,
    plannedTasks,
    quickTasks,
    resources,
    priorities: planQuery.data?.priorities ?? [],
    dueCount,
    todayMinutes,
    pomodoroMinutes,
    todayLayout,
    streak,
    showEveningBanner,
    showWelcomeCard,
    dismissWelcomeCard: handleDismissWelcome,
    feedback,
    setFeedback,
    busyTask: updateTask.isPending || deleteTask.isPending,
    loggingSession: createSession.isPending,
    toggleTaskDone,
    addQuickTask,
    editQuickTask,
    deleteQuickTask,
    changePomodoroMinutes,
    logSession,
  };
}

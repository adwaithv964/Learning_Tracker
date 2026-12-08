import { useEffect, useMemo, useState } from 'react';
import { addDays, todayInTimezone } from '../../lib/date';
import {
  useCreateStudySession,
  useDailyPlan,
  useDailyStats,
  useDueCards,
  useResources,
  useSessionsByDate,
  useTasksByDate,
  useUpdateTask,
  useUserSettings,
  type CreateStudySessionInput,
  type Task,
} from '../../lib/db';
import { isEveningReviewWindow } from '../../lib/logic/pomodoro';
import { computeStreak } from '../../lib/logic/streak';
import {
  dismissWelcome,
  hasDismissedWelcome,
  isFirstRunEmptyWorkspace,
} from '../../lib/logic/welcome';

export function useTodayScreen(userId: string) {
  const settingsQuery = useUserSettings(userId);
  const timezone = settingsQuery.data?.timezone ?? 'Asia/Kolkata';
  const cardLimit = settingsQuery.data?.daily_card_limit ?? 20;
  const today = useMemo(() => todayInTimezone(timezone), [timezone]);
  const statsFrom = useMemo(() => addDays(today, -365), [today]);

  const planQuery = useDailyPlan(userId, today);
  const tasksQuery = useTasksByDate(userId, today);
  const sessionsQuery = useSessionsByDate(userId, today);
  const dueCardsQuery = useDueCards(userId, today, cardLimit);
  const resourcesQuery = useResources(userId);
  const statsQuery = useDailyStats(userId, statsFrom, today);

  const updateTask = useUpdateTask(userId);
  const createSession = useCreateStudySession(userId);

  const [feedback, setFeedback] = useState<{ tone: 'success' | 'danger'; text: string } | null>(
    null,
  );
  const [welcomeDismissed, setWelcomeDismissed] = useState(() => hasDismissedWelcome(userId));

  useEffect(() => {
    setWelcomeDismissed(hasDismissedWelcome(userId));
  }, [userId]);

  const tasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);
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
    } catch (err) {
      setFeedback({
        tone: 'danger',
        text: err instanceof Error ? err.message : 'Could not update task.',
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
    resources,
    priorities: planQuery.data?.priorities ?? [],
    dueCount,
    todayMinutes,
    streak,
    showEveningBanner,
    showWelcomeCard,
    dismissWelcomeCard: handleDismissWelcome,
    feedback,
    setFeedback,
    updatingTask: updateTask.isPending,
    loggingSession: createSession.isPending,
    toggleTaskDone,
    logSession,
  };
}

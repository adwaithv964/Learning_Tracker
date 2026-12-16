import { useMemo, useState } from 'react';
import { addDays, endOfMonth, startOfMonth, todayInTimezone, type IsoDate } from '../../lib/date';
import {
  useAllStudySessions,
  useCreateHabit,
  useCreateHabitsBulk,
  useDailyStats,
  useHabitLogsRange,
  useHabits,
  useResources,
  useReviewLogsRange,
  useUpsertHabitLog,
  useUserSettings,
} from '../../lib/db';
import {
  buildDailyMinutesSeries,
  buildDefaultHabitInputs,
  buildHabitScoreSeries,
  buildTopResourceMinutes,
  buildWeeklyCardsReviewedSeries,
  buildWeeklyTasksRateSeries,
  shiftMonth,
  summarizeTaskProgress,
} from '../../lib/logic/stats';
import { computeStreak } from '../../lib/logic/streak';

export function useStatsScreen(userId: string) {
  const settingsQuery = useUserSettings(userId);
  const timezone = settingsQuery.data?.timezone ?? 'Asia/Kolkata';
  const today = useMemo(() => todayInTimezone(timezone), [timezone]);

  const [selectedMonth, setSelectedMonth] = useState<IsoDate | null>(null);
  const monthAnchor = selectedMonth ?? startOfMonth(today);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const monthStart = useMemo(() => startOfMonth(monthAnchor), [monthAnchor]);
  const monthEnd = useMemo(() => endOfMonth(monthAnchor), [monthAnchor]);
  const days30Start = useMemo(() => addDays(today, -29), [today]);
  const weeks8Start = useMemo(() => addDays(today, -55), [today]);
  const yearStart = useMemo(() => addDays(today, -365), [today]);

  const statsQuery = useDailyStats(userId, yearStart, today);
  const sessionsQuery = useAllStudySessions(userId);
  const resourcesQuery = useResources(userId);
  const reviewLogsQuery = useReviewLogsRange(userId, weeks8Start, today);
  const habitsQuery = useHabits(userId);
  const habitLogsQuery = useHabitLogsRange(userId, monthStart, monthEnd);

  const createHabit = useCreateHabit(userId);
  const createHabitsBulk = useCreateHabitsBulk(userId);
  const upsertHabitLog = useUpsertHabitLog(userId);

  const dailyStats = useMemo(() => statsQuery.data ?? [], [statsQuery.data]);
  const habits = useMemo(() => habitsQuery.data ?? [], [habitsQuery.data]);
  const habitLogs = useMemo(() => habitLogsQuery.data ?? [], [habitLogsQuery.data]);

  const streak = useMemo(() => computeStreak(dailyStats, today), [dailyStats, today]);
  const dailyMinutes = useMemo(
    () => buildDailyMinutesSeries(dailyStats, days30Start, today),
    [dailyStats, days30Start, today],
  );
  const minutes30d = useMemo(
    () => dailyMinutes.reduce((sum, p) => sum + p.minutes, 0),
    [dailyMinutes],
  );
  const weeklyTasks = useMemo(
    () => buildWeeklyTasksRateSeries(dailyStats, weeks8Start, today),
    [dailyStats, weeks8Start, today],
  );
  const topResources = useMemo(
    () => buildTopResourceMinutes(sessionsQuery.data ?? [], resourcesQuery.data ?? [], 8),
    [sessionsQuery.data, resourcesQuery.data],
  );
  const weeklyCards = useMemo(
    () => buildWeeklyCardsReviewedSeries(reviewLogsQuery.data ?? [], weeks8Start, today),
    [reviewLogsQuery.data, weeks8Start, today],
  );
  const habitScores = useMemo(
    () => buildHabitScoreSeries(habits, habitLogs, monthStart, monthEnd),
    [habits, habitLogs, monthStart, monthEnd],
  );
  const todayScore = habitScores.find((p) => p.day === today)?.score ?? 0;
  const taskProgress = useMemo(
    () => summarizeTaskProgress(dailyStats, today),
    [dailyStats, today],
  );

  const toggleHabit = async (habitId: string, logDate: IsoDate, done: boolean) => {
    setErrorMsg(null);
    try {
      await upsertHabitLog.mutateAsync({ habit_id: habitId, log_date: logDate, done });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update habit.');
    }
  };

  const addHabit = async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setErrorMsg(null);
    try {
      const activeCount = habits.filter((h) => !h.archived).length;
      await createHabit.mutateAsync({ name: trimmed, sort: activeCount });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add habit.');
    }
  };

  const loadCommonHabits = async () => {
    if (habits.length > 0) return;
    setErrorMsg(null);
    try {
      await createHabitsBulk.mutateAsync(buildDefaultHabitInputs());
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not load common habits.');
    }
  };

  return {
    today,
    monthAnchor,
    shiftMonthBy: (delta: number) => setSelectedMonth(shiftMonth(monthAnchor, delta)),
    isLoading: statsQuery.isLoading || habitsQuery.isLoading,
    isError:
      statsQuery.isError ||
      habitsQuery.isError ||
      habitLogsQuery.isError ||
      sessionsQuery.isError ||
      reviewLogsQuery.isError,
    retry: () => {
      void statsQuery.refetch();
      void habitsQuery.refetch();
      void habitLogsQuery.refetch();
      void sessionsQuery.refetch();
      void reviewLogsQuery.refetch();
    },
    habits,
    habitLogs,
    streak,
    minutes30d,
    todayScore,
    taskProgress,
    dailyMinutes,
    weeklyTasks,
    topResources,
    weeklyCards,
    habitScores,
    errorMsg,
    setErrorMsg,
    togglingHabit: upsertHabitLog.isPending,
    savingHabit: createHabit.isPending || createHabitsBulk.isPending,
    toggleHabit,
    addHabit,
    loadCommonHabits,
  };
}

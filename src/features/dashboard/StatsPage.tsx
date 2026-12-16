import { Button, Card, Skeleton, Toast } from '../../components/ui';
import { useAuth } from '../auth/authContext';
import { MonthlyHabitGrid } from '../habits/MonthlyHabitGrid';
import { HabitScoreLineChart } from './charts/HabitScoreLineChart';
import { MinutesBarChart } from './charts/MinutesBarChart';
import { TopResourcesChart } from './charts/TopResourcesChart';
import { WeeklyCardsChart } from './charts/WeeklyCardsChart';
import { WeeklyTasksChart } from './charts/WeeklyTasksChart';
import { StatsSummaryCards } from './StatsSummaryCards';
import { useStatsScreen } from './useStatsScreen';

export function StatsPage() {
  const { user } = useAuth();
  const s = useStatsScreen(user?.id ?? '');

  if (s.isLoading) {
    return (
      <section className="space-y-4" aria-label="Loading stats">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-56 w-full" />
      </section>
    );
  }

  if (s.isError) {
    return (
      <Card className="space-y-3">
        <Toast tone="danger" message="Could not load stats." />
        <Button variant="secondary" onClick={s.retry}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <section aria-labelledby="page-heading" className="space-y-4">
      <h1 id="page-heading" className="text-lg font-semibold text-text">
        Stats
      </h1>

      {s.errorMsg ? (
        <Toast tone="danger" message={s.errorMsg} onDismiss={() => s.setErrorMsg(null)} />
      ) : null}

      <StatsSummaryCards
        currentStreak={s.streak.current}
        bestStreak={s.streak.best}
        minutes30d={s.minutes30d}
        todayScore={s.todayScore}
        taskProgress={s.taskProgress}
      />

      <MonthlyHabitGrid
        monthAnchor={s.monthAnchor}
        today={s.today}
        habits={s.habits}
        logs={s.habitLogs}
        busy={s.togglingHabit}
        savingHabit={s.savingHabit}
        onShiftMonth={s.shiftMonthBy}
        onToggle={(habitId, logDate, nextDone) => void s.toggleHabit(habitId, logDate, nextDone)}
        onAddHabit={s.addHabit}
        onLoadCommonHabits={s.loadCommonHabits}
      />

      <HabitScoreLineChart data={s.habitScores} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <MinutesBarChart data={s.dailyMinutes} />
        <WeeklyTasksChart data={s.weeklyTasks} />
        <TopResourcesChart data={s.topResources} />
        <WeeklyCardsChart data={s.weeklyCards} />
      </div>
    </section>
  );
}

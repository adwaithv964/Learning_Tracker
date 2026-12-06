import { Link } from 'react-router-dom';
import { Flame, Moon } from 'lucide-react';
import { Button, Card, Chip, Skeleton, Toast } from '../../components/ui';
import { formatDisplayDate } from '../../lib/date';
import { useAuth } from '../auth/authContext';
import { PomodoroCard } from './PomodoroCard';
import { TodaySidebarCards } from './TodaySidebarCards';
import { TodayTasksCard } from './TodayTasksCard';
import { useTodayScreen } from './useTodayScreen';

export function TodayPage() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const s = useTodayScreen(userId);

  if (s.tasksQuery.isLoading || s.planQuery.isLoading) {
    return (
      <section className="space-y-4" aria-label="Loading today">
        <Skeleton className="h-7 w-44" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-44 w-full" />
      </section>
    );
  }

  if (s.tasksQuery.isError || s.planQuery.isError) {
    return (
      <Card className="space-y-3">
        <Toast tone="danger" message="Could not load today's workspace." />
        <Button variant="secondary" onClick={() => void s.tasksQuery.refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <section aria-labelledby="page-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 id="page-heading" className="text-lg font-semibold text-text">
            Today
          </h1>
          <p className="text-xs text-text-muted">{formatDisplayDate(s.today)}</p>
        </div>
        <Chip tone={s.streak.qualifiedToday ? 'success' : 'neutral'}>
          <Flame size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>{s.streak.current} day streak</span>
        </Chip>
      </div>

      {s.feedback ? (
        <Toast
          tone={s.feedback.tone}
          message={s.feedback.text}
          onDismiss={() => s.setFeedback(null)}
        />
      ) : null}

      {s.showEveningBanner ? (
        <Card className="flex items-center justify-between gap-3 border-accent">
          <div className="flex items-center gap-2.5 min-w-0">
            <Moon
              size={20}
              strokeWidth={1.75}
              className="text-accent shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text">Review your day</p>
              <p className="text-xs text-text-muted">Carry pending tasks and plan tomorrow.</p>
            </div>
          </div>
          <Link
            to="/nightly-review"
            className="min-h-[44px] px-3 shrink-0 inline-flex items-center rounded-input bg-accent text-accent-fg text-xs font-medium hover:opacity-90 transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Nightly review
          </Link>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-4">
          <PomodoroCard
            userId={userId}
            todayMinutes={s.todayMinutes}
            tasks={s.tasks}
            resources={s.resources}
            savingSession={s.loggingSession}
            onLogSession={s.logSession}
          />
          <TodayTasksCard
            tasks={s.tasks}
            busy={s.updatingTask}
            onToggleDone={(t) => void s.toggleTaskDone(t)}
          />
        </div>
        <div className="lg:col-span-5">
          <TodaySidebarCards priorities={s.priorities} dueCount={s.dueCount} />
        </div>
      </div>
    </section>
  );
}

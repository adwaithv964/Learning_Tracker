import { Flame, Info, Moon } from 'lucide-react';
import { Button, Card, Chip, LinkButton, Skeleton, Toast } from '../../components/ui';
import { formatDisplayDate } from '../../lib/date';
import { useAuth } from '../auth/authContext';
import { TodayCardSlot } from './TodayCardSlot';
import { TodayTasksCard } from './TodayTasksCard';
import { useTodayScreen } from './useTodayScreen';
import { WelcomeCard } from './WelcomeCard';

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

  const visibleCards = s.todayLayout.filter((item) => item.visible);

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
          actionLabel={s.feedback.actionLabel}
          onAction={s.feedback.onAction}
          onDismiss={() => s.setFeedback(null)}
        />
      ) : null}

      {s.showWelcomeCard ? <WelcomeCard onDismiss={s.dismissWelcomeCard} /> : null}

      {s.showEveningBanner ? (
        <Card className="flex items-center justify-between gap-3 border-accent">
          <div className="flex items-center gap-2.5 min-w-0">
            <Moon size={20} strokeWidth={1.75} className="text-accent shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text">Review your day</p>
              <p className="text-xs text-text-muted">Carry pending tasks and plan tomorrow.</p>
            </div>
          </div>
          <LinkButton to="/nightly-review" variant="primary" size="sm" className="shrink-0">
            Nightly review
          </LinkButton>
        </Card>
      ) : null}

      {visibleCards.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 space-y-4">
            {visibleCards.map((item) => (
              <TodayCardSlot key={item.id} cardId={item.id} userId={userId} screen={s} />
            ))}
          </div>
          <div className="lg:col-span-5">
            <TodayTasksCard
              tasks={s.plannedTasks}
              busy={s.busyTask}
              onToggleDone={(t) => void s.toggleTaskDone(t)}
            />
          </div>
        </div>
      ) : (
        <TodayTasksCard
          tasks={s.plannedTasks}
          busy={s.busyTask}
          onToggleDone={(t) => void s.toggleTaskDone(t)}
        />
      )}

      <Card className="flex flex-wrap items-center justify-between gap-3 lg:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <Info size={20} strokeWidth={1.75} className="text-accent shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-text">What is LearnFlow?</p>
            <p className="text-xs text-text-muted">
              Read the quick start and step-by-step guide for every page.
            </p>
          </div>
        </div>
        <LinkButton to="/about" variant="secondary" size="sm" className="shrink-0">
          About &amp; guide
        </LinkButton>
      </Card>
    </section>
  );
}

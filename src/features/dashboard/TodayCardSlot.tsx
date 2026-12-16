import type { TodayCardId } from '../../lib/logic/todayLayout';
import { PomodoroCard } from './PomodoroCard';
import { QuickCaptureCard } from './QuickCaptureCard';
import { TodayPrioritiesCard, TodayReviewDueCard } from './TodaySidebarCards';
import type { useTodayScreen } from './useTodayScreen';

export interface TodayCardSlotProps {
  cardId: TodayCardId;
  userId: string;
  screen: ReturnType<typeof useTodayScreen>;
}

export function TodayCardSlot({ cardId, userId, screen }: TodayCardSlotProps) {
  switch (cardId) {
    case 'quick_capture':
      return (
        <QuickCaptureCard
          quickTasks={screen.quickTasks}
          resources={screen.resources}
          busy={screen.busyTask}
          onAdd={screen.addQuickTask}
          onToggleDone={(t) => void screen.toggleTaskDone(t)}
          onEdit={screen.editQuickTask}
          onDelete={screen.deleteQuickTask}
        />
      );
    case 'priorities':
      return <TodayPrioritiesCard priorities={screen.priorities} />;
    case 'pomodoro':
      return (
        <PomodoroCard
          userId={userId}
          preferredFocusMinutes={screen.pomodoroMinutes}
          todayMinutes={screen.todayMinutes}
          tasks={screen.tasks}
          resources={screen.resources}
          savingSession={screen.loggingSession}
          onChangeFocusMinutes={screen.changePomodoroMinutes}
          onLogSession={screen.logSession}
        />
      );
    case 'review_due':
      return <TodayReviewDueCard dueCount={screen.dueCount} />;
  }
}

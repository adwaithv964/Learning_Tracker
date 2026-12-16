import { Info } from 'lucide-react';
import { Button, Card, LinkButton, Skeleton, Toast } from '../../components/ui';
import { useAuth } from '../auth/authContext';
import { DataActionsCard } from './DataActionsCard';
import { ManageHabitsCard } from './ManageHabitsCard';
import { NotificationsCard } from './NotificationsCard';
import { PreferencesCard } from './PreferencesCard';
import { TodayLayoutCard } from './TodayLayoutCard';
import { useSettingsScreen } from './useSettingsScreen';

export function SettingsPage() {
  const { user, signOut } = useAuth();
  const s = useSettingsScreen(user?.id ?? '', signOut);

  if (s.settingsQuery.isLoading || s.habitsQuery.isLoading) {
    return (
      <section className="space-y-4" aria-label="Loading settings">
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-44 w-full" />
      </section>
    );
  }

  if (s.settingsQuery.isError || !s.settings) {
    return (
      <Card className="space-y-3">
        <Toast tone="danger" message="Could not load settings." />
        <Button variant="secondary" onClick={() => void s.settingsQuery.refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <section aria-labelledby="page-heading" className="space-y-4">
      <h1 id="page-heading" className="text-lg font-semibold leading-tight text-text">
        Settings
      </h1>

      {s.feedback ? (
        <Toast
          tone={s.feedback.tone}
          message={s.feedback.text}
          onDismiss={() => s.setFeedback(null)}
        />
      ) : null}

      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-text-muted uppercase tracking-wide">Account</p>
          <p className="text-sm font-medium text-text mt-1">{user?.email ?? 'Signed in'}</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          disabled={s.busyAction !== null}
          onClick={() => void s.handleSignOut()}
        >
          {s.busyAction === 'signout' ? 'Signing out...' : 'Sign out'}
        </Button>
      </Card>

      <PreferencesCard
        settings={s.settings}
        saving={s.busyAction === 'prefs'}
        onSave={s.handleSavePreferences}
      />

      <TodayLayoutCard
        layout={s.todayLayout}
        busy={s.busyAction !== null}
        onToggle={s.handleToggleTodayCard}
        onMove={s.handleMoveTodayCard}
        onReset={s.handleResetTodayLayout}
      />

      <NotificationsCard
        settings={s.settings}
        permission={s.pushPermission}
        subscribed={s.isDeviceSubscribed}
        vapidConfigured={s.vapidConfigured}
        showIosHomeScreenNote={s.showIosHomeScreenNote}
        busyAction={s.busyAction}
        onToggleSubscription={s.handleTogglePushSubscription}
        onSaveTimes={s.handleSaveReminderTimes}
        onSendTest={s.handleSendTestPush}
      />

      <ManageHabitsCard
        activeHabits={s.activeHabits}
        archivedHabits={s.archivedHabits}
        busy={s.busyAction !== null}
        onAdd={s.handleAddHabit}
        onLoadCommon={s.handleLoadCommonHabits}
        onRename={s.handleRenameHabit}
        onMove={s.handleMoveHabit}
        onToggleArchive={s.handleToggleArchive}
      />

      <DataActionsCard
        busyAction={s.busyAction}
        onExport={s.handleExport}
        onDeleteAll={s.handleDeleteAllData}
      />

      <Card className="flex flex-wrap items-center justify-between gap-3 lg:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <Info size={20} strokeWidth={1.75} className="text-accent shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-text">What is LearnFlow?</p>
            <p className="text-xs text-text-muted">
              Read the daily loop, FAQ, and step-by-step guide for every page.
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

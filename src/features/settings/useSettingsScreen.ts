import { useEffect, useMemo, useState } from 'react';
import { todayInTimezone } from '../../lib/date';
import {
  deleteAllUserData,
  fetchAllUserData,
  useCreateHabit,
  useCreateHabitsBulk,
  useDeletePushSubscriptionByEndpoint,
  useHabits,
  usePushSubscriptions,
  useUpdateHabit,
  useUpdateUserSettings,
  useUpsertPushSubscription,
  useUserSettings,
  type Habit,
} from '../../lib/db';
import {
  buildJsonExport,
  buildUnifiedCsvExport,
  triggerFileDownload,
} from '../../lib/logic/export';
import { getReorderSwap } from '../../lib/logic/resources';
import { buildDefaultHabitInputs } from '../../lib/logic/stats';
import {
  moveTodayCard,
  resetTodayLayout,
  resolveTodayLayout,
  toggleTodayCardVisibility,
  type TodayCardId,
} from '../../lib/logic/todayLayout';
import {
  getBrowserPushEndpoint,
  getNotificationPermissionState,
  getVapidPublicKey,
  isIosBrowser,
  isStandalonePwa,
  sendTestPushNotification,
  subscribeBrowserPush,
  unsubscribeBrowserPush,
  type PushPermissionState,
} from '../../lib/push';
import { saveTheme, type ThemePreference } from '../../lib/theme';

export function useSettingsScreen(
  userId: string,
  signOut: () => Promise<{ error: string | null }>,
) {
  const settingsQuery = useUserSettings(userId);
  const habitsQuery = useHabits(userId);
  const pushSubsQuery = usePushSubscriptions(userId);
  const updateSettings = useUpdateUserSettings(userId);
  const upsertPushSub = useUpsertPushSubscription(userId);
  const deletePushSubByEndpoint = useDeletePushSubscriptionByEndpoint(userId);
  const createHabit = useCreateHabit(userId);
  const createHabitsBulk = useCreateHabitsBulk(userId);
  const updateHabit = useUpdateHabit(userId);

  const [feedback, setFeedback] = useState<{ tone: 'success' | 'danger'; text: string } | null>(
    null,
  );
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [pushPermission, setPushPermission] = useState<PushPermissionState>(() =>
    getNotificationPermissionState(),
  );
  const [browserEndpoint, setBrowserEndpoint] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const syncPushState = () => {
      setPushPermission(getNotificationPermissionState());
      void getBrowserPushEndpoint()
        .then((endpoint) => {
          if (active) setBrowserEndpoint(endpoint);
        })
        .catch(() => {
          if (active) setBrowserEndpoint(null);
        });
    };

    syncPushState();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncPushState();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const settings = settingsQuery.data ?? null;
  const habits = useMemo(() => habitsQuery.data ?? [], [habitsQuery.data]);
  const pushSubs = useMemo(() => pushSubsQuery.data ?? [], [pushSubsQuery.data]);
  const isDeviceSubscribed = Boolean(
    browserEndpoint && pushSubs.some((sub) => sub.endpoint === browserEndpoint),
  );
  const vapidPublicKey = getVapidPublicKey();
  const showIosHomeScreenNote = isIosBrowser() && !isStandalonePwa();
  const activeHabits = useMemo(() => habits.filter((h) => !h.archived), [habits]);
  const archivedHabits = useMemo(() => habits.filter((h) => h.archived), [habits]);
  const todayLayout = useMemo(
    () => resolveTodayLayout(settings?.today_layout),
    [settings?.today_layout],
  );

  const runAction = async (label: string, fn: () => Promise<void>, successText?: string) => {
    setFeedback(null);
    setBusyAction(label);
    try {
      await fn();
      if (successText) setFeedback({ tone: 'success', text: successText });
    } catch (err) {
      setFeedback({
        tone: 'danger',
        text: err instanceof Error ? err.message : 'Action failed.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSavePreferences = (input: {
    theme: ThemePreference;
    timezone: string;
    max_active: number;
    daily_card_limit: number;
  }) =>
    runAction(
      'prefs',
      async () => {
        await updateSettings.mutateAsync(input);
        saveTheme(input.theme);
      },
      'Preferences saved.',
    );

  const handleMoveHabit = (habit: Habit, dir: 'up' | 'down') => {
    const swap = getReorderSwap(activeHabits, habit.id, dir);
    if (!swap) return;
    void runAction('habit-move', async () => {
      await Promise.all([
        updateHabit.mutateAsync({ id: swap[0].id, input: { sort: swap[0].sort } }),
        updateHabit.mutateAsync({ id: swap[1].id, input: { sort: swap[1].sort } }),
      ]);
    });
  };

  const handleExport = (format: 'json' | 'csv') =>
    runAction(
      `export-${format}`,
      async () => {
        const payload = await fetchAllUserData(userId);
        const stamp = todayInTimezone(settings?.timezone ?? 'Asia/Kolkata');
        if (format === 'json') {
          const json = buildJsonExport(payload, new Date().toISOString());
          triggerFileDownload(`learnflow-backup-${stamp}.json`, json, 'application/json');
        } else {
          const csv = buildUnifiedCsvExport(payload);
          triggerFileDownload(`learnflow-export-${stamp}.csv`, csv, 'text/csv;charset=utf-8');
        }
      },
      `Exported ${format.toUpperCase()} file.`,
    );

  const handleDeleteAllData = () =>
    runAction('delete-data', async () => {
      await deleteAllUserData(userId);
      await signOut();
    });

  const handleTogglePushSubscription = () =>
    runAction('push-toggle', async () => {
      if (isDeviceSubscribed || browserEndpoint) {
        const removedEndpoint = (await unsubscribeBrowserPush()) ?? browserEndpoint;
        if (removedEndpoint) {
          await deletePushSubByEndpoint.mutateAsync(removedEndpoint);
        }
        setBrowserEndpoint(null);
        setPushPermission(getNotificationPermissionState());
        setFeedback({ tone: 'success', text: 'Push reminders disabled on this device.' });
        return;
      }

      if (!vapidPublicKey) {
        throw new Error('VITE_VAPID_PUBLIC_KEY is not configured.');
      }

      const result = await subscribeBrowserPush(vapidPublicKey);
      setPushPermission(result.permission);
      if (result.permission !== 'granted' || !result.subscription) {
        throw new Error('Notification permission was not granted.');
      }
      await upsertPushSub.mutateAsync(result.subscription);
      setBrowserEndpoint(result.subscription.endpoint);
      setFeedback({ tone: 'success', text: 'Push reminders enabled on this device.' });
    });

  const handleSaveReminderTimes = (input: { review_reminder: string; plan_reminder: string }) =>
    runAction(
      'push-times',
      async () => {
        await updateSettings.mutateAsync(input);
      },
      'Reminder times saved.',
    );

  const handleSendTestPush = () =>
    runAction(
      'push-test',
      async () => {
        await sendTestPushNotification();
      },
      'Test notification sent.',
    );

  const handleToggleTodayCard = (cardId: TodayCardId) => {
    const nextLayout = toggleTodayCardVisibility(todayLayout, cardId);
    void runAction('today-layout', async () => {
      await updateSettings.mutateAsync({ today_layout: nextLayout });
    });
  };

  const handleMoveTodayCard = (cardId: TodayCardId, dir: 'up' | 'down') => {
    const nextLayout = moveTodayCard(todayLayout, cardId, dir);
    void runAction('today-layout', async () => {
      await updateSettings.mutateAsync({ today_layout: nextLayout });
    });
  };

  const handleResetTodayLayout = () => {
    void runAction(
      'today-layout',
      async () => {
        await updateSettings.mutateAsync({ today_layout: resetTodayLayout() });
      },
      'Today layout reset to default.',
    );
  };

  return {
    settingsQuery,
    habitsQuery,
    settings,
    todayLayout,
    activeHabits,
    archivedHabits,
    pushPermission,
    isDeviceSubscribed,
    vapidConfigured: Boolean(vapidPublicKey),
    showIosHomeScreenNote,
    feedback,
    setFeedback,
    busyAction,
    handleSavePreferences,
    handleToggleTodayCard,
    handleMoveTodayCard,
    handleResetTodayLayout,
    handleTogglePushSubscription,
    handleSaveReminderTimes,
    handleSendTestPush,
    handleAddHabit: (name: string) =>
      runAction('habit-add', async () => {
        await createHabit.mutateAsync({ name, sort: activeHabits.length });
      }),
    handleLoadCommonHabits: () =>
      runAction(
        'habit-seed',
        async () => {
          if (habits.length > 0) return;
          await createHabitsBulk.mutateAsync(buildDefaultHabitInputs());
        },
        'Common habits loaded.',
      ),
    handleRenameHabit: (id: string, name: string) =>
      runAction(
        'habit-rename',
        async () => {
          await updateHabit.mutateAsync({ id, input: { name } });
        },
        'Habit updated.',
      ),
    handleMoveHabit,
    handleToggleArchive: (habit: Habit) =>
      runAction('habit-archive', async () => {
        await updateHabit.mutateAsync({ id: habit.id, input: { archived: !habit.archived } });
      }),
    handleExport,
    handleDeleteAllData,
    handleSignOut: () =>
      runAction('signout', async () => {
        const { error } = await signOut();
        if (error) throw new Error(error);
      }),
  };
}

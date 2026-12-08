import { useMemo, useState } from 'react';
import { todayInTimezone } from '../../lib/date';
import {
  deleteAllUserData,
  fetchAllUserData,
  useCreateHabit,
  useCreateHabitsBulk,
  useHabits,
  useUpdateHabit,
  useUpdateUserSettings,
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
import { saveTheme, type ThemePreference } from '../../lib/theme';

export function useSettingsScreen(
  userId: string,
  signOut: () => Promise<{ error: string | null }>,
) {
  const settingsQuery = useUserSettings(userId);
  const habitsQuery = useHabits(userId);
  const updateSettings = useUpdateUserSettings(userId);
  const createHabit = useCreateHabit(userId);
  const createHabitsBulk = useCreateHabitsBulk(userId);
  const updateHabit = useUpdateHabit(userId);

  const [feedback, setFeedback] = useState<{ tone: 'success' | 'danger'; text: string } | null>(
    null,
  );
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const settings = settingsQuery.data ?? null;
  const habits = useMemo(() => habitsQuery.data ?? [], [habitsQuery.data]);
  const activeHabits = useMemo(() => habits.filter((h) => !h.archived), [habits]);
  const archivedHabits = useMemo(() => habits.filter((h) => h.archived), [habits]);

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

  return {
    settingsQuery,
    habitsQuery,
    settings,
    activeHabits,
    archivedHabits,
    feedback,
    setFeedback,
    busyAction,
    handleSavePreferences,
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

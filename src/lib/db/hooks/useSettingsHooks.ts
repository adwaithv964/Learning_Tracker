import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dbKeys } from '../queryKeys';
import {
  ensureUserSettings,
  updateUserSettings,
  type UpdateUserSettingsInput,
  type UserSettings,
} from '../userSettings';

export function useUserSettings(userId: string | undefined) {
  return useQuery({
    queryKey: dbKeys.userSettings(userId ?? ''),
    queryFn: () => ensureUserSettings(userId!),
    enabled: Boolean(userId),
  });
}

export function useUpdateUserSettings(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateUserSettingsInput) => updateUserSettings(userId, input),
    onMutate: async (input) => {
      if (!userId) return undefined;
      await qc.cancelQueries({ queryKey: dbKeys.userSettings(userId) });
      const prev = qc.getQueryData<UserSettings>(dbKeys.userSettings(userId));
      if (prev) {
        qc.setQueryData(dbKeys.userSettings(userId), { ...prev, ...input });
      }
      return { prev };
    },
    onSuccess: (updated) => {
      if (userId) {
        qc.setQueryData(dbKeys.userSettings(userId), updated);
      }
    },
  });
}

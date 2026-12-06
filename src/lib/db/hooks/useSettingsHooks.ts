import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dbKeys } from '../queryKeys';
import {
  ensureUserSettings,
  updateUserSettings,
  type UpdateUserSettingsInput,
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
    onSuccess: (updated) => {
      qc.setQueryData(dbKeys.userSettings(userId), updated);
    },
  });
}

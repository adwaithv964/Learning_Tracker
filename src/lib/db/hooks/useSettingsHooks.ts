import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dbKeys } from '../queryKeys';
import {
  deletePushSubscriptionByEndpoint,
  listPushSubscriptions,
  upsertPushSubscription,
  type UpsertPushSubscriptionInput,
} from '../pushSubscriptions';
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

export function usePushSubscriptions(userId: string | undefined) {
  return useQuery({
    queryKey: dbKeys.pushSubscriptions(userId ?? ''),
    queryFn: () => listPushSubscriptions(userId!),
    enabled: Boolean(userId),
  });
}

export function useUpsertPushSubscription(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertPushSubscriptionInput) => upsertPushSubscription(userId, input),
    onSuccess: () => {
      if (userId) {
        void qc.invalidateQueries({ queryKey: dbKeys.pushSubscriptions(userId) });
      }
    },
  });
}

export function useDeletePushSubscriptionByEndpoint(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (endpoint: string) => deletePushSubscriptionByEndpoint(userId, endpoint),
    onSuccess: () => {
      if (userId) {
        void qc.invalidateQueries({ queryKey: dbKeys.pushSubscriptions(userId) });
      }
    },
  });
}

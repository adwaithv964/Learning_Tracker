import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dbKeys } from '../queryKeys';
import {
  createResource,
  createResourcesBulk,
  deleteResource,
  listResources,
  updateResource,
  type CreateResourceInput,
  type UpdateResourceInput,
} from '../resources';
import {
  createResourceStep,
  deleteResourceStep,
  listResourceSteps,
  updateResourceStep,
  type CreateResourceStepInput,
  type UpdateResourceStepInput,
} from '../resourceSteps';

export function useResources(userId: string | undefined) {
  return useQuery({
    queryKey: dbKeys.resources(userId ?? ''),
    queryFn: () => listResources(userId!),
    enabled: Boolean(userId),
  });
}

export function useCreateResource(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateResourceInput) => createResource(userId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: dbKeys.resources(userId) }),
  });
}

export function useCreateResourcesBulk(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (inputs: CreateResourceInput[]) => createResourcesBulk(userId, inputs),
    onSuccess: () => qc.invalidateQueries({ queryKey: dbKeys.resources(userId) }),
  });
}

export function useUpdateResource(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateResourceInput }) =>
      updateResource(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: dbKeys.resources(userId) }),
  });
}

export function useDeleteResource(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteResource(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: dbKeys.resources(userId) }),
  });
}

export function useResourceSteps(userId: string | undefined, resourceId?: string) {
  return useQuery({
    queryKey: dbKeys.resourceSteps(userId ?? '', resourceId),
    queryFn: () => listResourceSteps(userId!, resourceId),
    enabled: Boolean(userId),
  });
}

export function useCreateResourceStep(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateResourceStepInput) => createResourceStep(userId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: dbKeys.resourceSteps(userId) }),
  });
}

export function useUpdateResourceStep(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateResourceStepInput }) =>
      updateResourceStep(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: dbKeys.resourceSteps(userId) }),
  });
}

export function useDeleteResourceStep(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteResourceStep(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: dbKeys.resourceSteps(userId) }),
  });
}

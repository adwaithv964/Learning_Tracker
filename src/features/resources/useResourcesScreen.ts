import { useMemo, useState } from 'react';
import seedJson from '../../../docs/seed-resources.json';
import { todayInTimezone } from '../../lib/date';
import {
  useAllStudySessions,
  useCreateResource,
  useCreateResourcesBulk,
  useCreateResourceStep,
  useDeleteResource,
  useDeleteResourceStep,
  useResources,
  useResourceSteps,
  useUpdateResource,
  useUpdateResourceStep,
  useUserSettings,
  type CreateResourceInput,
  type Resource,
  type ResourceStatus,
  type ResourceStep,
} from '../../lib/db';
import {
  computeMinutesByResource,
  formatResourceError,
  getReorderSwap,
  groupResourcesByPhase,
  groupStepsByResource,
  hasSeedImported,
  markSeedImported,
  parseSeedResources,
  type PhaseNumber,
} from '../../lib/logic/resources';

export type FilterTab = 'all' | 'active' | 'todo' | 'done';

export function useResourcesScreen(userId: string) {
  const settingsQuery = useUserSettings(userId);
  const resourcesQuery = useResources(userId);
  const stepsQuery = useResourceSteps(userId);
  const sessionsQuery = useAllStudySessions(userId);

  const createResource = useCreateResource(userId);
  const createBulk = useCreateResourcesBulk(userId);
  const updateResource = useUpdateResource(userId);
  const deleteResource = useDeleteResource(userId);
  const createStep = useCreateResourceStep(userId);
  const updateStep = useUpdateResourceStep(userId);
  const deleteStep = useDeleteResourceStep(userId);

  const [filter, setFilter] = useState<FilterTab>('all');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Resource | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [seedHidden, setSeedHidden] = useState(() => (userId ? hasSeedImported(userId) : false));

  const resources = useMemo(() => resourcesQuery.data ?? [], [resourcesQuery.data]);
  const activeCount = resources.filter((r) => r.status === 'active').length;
  const maxActive = settingsQuery.data?.max_active ?? 2;
  const timezone = settingsQuery.data?.timezone ?? 'Asia/Kolkata';

  const filtered = useMemo(
    () => (filter === 'all' ? resources : resources.filter((r) => r.status === filter)),
    [resources, filter],
  );
  const grouped = useMemo(() => groupResourcesByPhase(filtered), [filtered]);
  const stepsByResource = useMemo(
    () => groupStepsByResource(stepsQuery.data ?? []),
    [stepsQuery.data],
  );
  const minutesByResource = useMemo(
    () => computeMinutesByResource(sessionsQuery.data ?? []),
    [sessionsQuery.data],
  );
  const detailResource = resources.find((r) => r.id === detailId) ?? null;

  const runMutation = async (fn: () => Promise<unknown>) => {
    setErrorMsg(null);
    try {
      await fn();
      return true;
    } catch (err) {
      setErrorMsg(formatResourceError(err));
      return false;
    }
  };

  const handleImportSeed = () =>
    runMutation(async () => {
      await createBulk.mutateAsync(parseSeedResources(seedJson));
      markSeedImported(userId);
      setSeedHidden(true);
    });

  const handleStatusChange = (resource: Resource, nextStatus: ResourceStatus) =>
    runMutation(() =>
      updateResource.mutateAsync({
        id: resource.id,
        input: {
          status: nextStatus,
          done_at: nextStatus === 'done' ? todayInTimezone(timezone) : null,
        },
      }),
    );

  const handleMove = (resource: Resource, direction: 'up' | 'down') => {
    const swap = getReorderSwap(
      grouped[resource.phase as PhaseNumber] ?? [],
      resource.id,
      direction,
    );
    if (!swap) return;
    void runMutation(() =>
      Promise.all([
        updateResource.mutateAsync({ id: swap[0].id, input: { sort: swap[0].sort } }),
        updateResource.mutateAsync({ id: swap[1].id, input: { sort: swap[1].sort } }),
      ]),
    );
  };

  const handleSaveForm = async (values: CreateResourceInput, existingId?: string) => {
    const ok = await runMutation(() =>
      existingId
        ? updateResource.mutateAsync({ id: existingId, input: values })
        : createResource.mutateAsync(values),
    );
    if (ok) {
      setFormOpen(false);
      setEditing(null);
    }
  };

  return {
    resourcesQuery,
    resources,
    filtered,
    grouped,
    stepsByResource,
    minutesByResource,
    activeCount,
    maxActive,
    filter,
    setFilter,
    errorMsg,
    setErrorMsg,
    formOpen,
    setFormOpen,
    editing,
    setEditing,
    detailId,
    setDetailId,
    detailResource,
    seedHidden,
    isImporting: createBulk.isPending,
    isSaving: createResource.isPending || updateResource.isPending,
    isBusy: updateResource.isPending,
    handleImportSeed,
    handleStatusChange,
    handleMove,
    handleSaveForm,
    handleDelete: async (id: string) => {
      await deleteResource.mutateAsync(id);
      setDetailId(null);
    },
    handleAddStep: async (resourceId: string, stepTitle: string) => {
      const current = stepsByResource[resourceId] ?? [];
      await createStep.mutateAsync({
        resource_id: resourceId,
        title: stepTitle,
        sort: current.length,
      });
    },
    handleToggleStep: (step: ResourceStep) =>
      updateStep.mutateAsync({ id: step.id, input: { done: !step.done } }),
    handleDeleteStep: (stepId: string) => deleteStep.mutateAsync(stepId),
  };
}

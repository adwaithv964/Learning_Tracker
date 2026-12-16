import type { IsoDate } from '../date';
import type { CreateTaskInput, Resource, Task } from '../db';

export interface CarryOverPlan {
  toCreate: CreateTaskInput[];
  originalIdsToMarkMoved: string[];
}

export function planCarryOver(
  sourceTasks: readonly Task[],
  existingTargetTasks: readonly Task[],
  targetDate: IsoDate,
  selectedIds?: ReadonlySet<string>,
): CarryOverPlan {
  const alreadyMovedIds = new Set<string>();
  let maxSort = -1;

  for (const target of existingTargetTasks) {
    if (target.moved_from) {
      alreadyMovedIds.add(target.moved_from);
    }
    if (target.sort > maxSort) {
      maxSort = target.sort;
    }
  }

  let nextSort = maxSort + 1;
  const toCreate: CreateTaskInput[] = [];
  const originalIdsToMarkMoved: string[] = [];

  for (const task of sourceTasks) {
    if (task.status !== 'todo') continue;
    if (selectedIds && !selectedIds.has(task.id)) continue;

    originalIdsToMarkMoved.push(task.id);
    if (alreadyMovedIds.has(task.id)) {
      continue;
    }

    alreadyMovedIds.add(task.id);
    toCreate.push({
      plan_date: targetDate,
      resource_id: task.resource_id,
      title: task.title,
      planned_start: task.planned_start,
      planned_minutes: task.planned_minutes,
      status: 'todo',
      moved_from: task.id,
      source: 'planned',
      sort: nextSort,
    });
    nextSort += 1;
  }

  return { toCreate, originalIdsToMarkMoved };
}

export function findNonActiveTaskResources(
  tasks: readonly Task[],
  resources: readonly Resource[],
): Resource[] {
  const byId = new Map(resources.map((r) => [r.id, r]));
  const seen = new Set<string>();
  const nonActive: Resource[] = [];

  for (const task of tasks) {
    if (task.status === 'moved' || task.status === 'skipped' || !task.resource_id) continue;
    const res = byId.get(task.resource_id);
    if (res && res.status !== 'active' && !seen.has(res.id)) {
      seen.add(res.id);
      nonActive.push(res);
    }
  }

  return nonActive;
}

export function normalizePriorities(items: readonly string[]): string[] {
  return items
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, 3);
}

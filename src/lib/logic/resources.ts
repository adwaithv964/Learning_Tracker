import { z } from 'zod';
import type { CreateResourceInput, Resource, ResourceStep, StudySession } from '../db';

export type PhaseNumber = 1 | 2 | 3 | 4;

export const PHASE_LABELS: Record<PhaseNumber, string> = {
  1: 'Phase 1 — Foundations',
  2: 'Phase 2 — Core Labs',
  3: 'Phase 3 — Advanced & Career',
  4: 'Phase 4 — Backlog Cleanup',
};

const seedItemSchema = z.object({
  phase: z.number().int().min(1).max(4),
  category: z.string().trim().min(1),
  title: z.string().trim().min(1),
  provider: z.string().trim().nullable().optional(),
});

export function parseSeedResources(raw: unknown): CreateResourceInput[] {
  const items = z.array(seedItemSchema).parse(raw);
  const perPhaseCount: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };

  return items.map((item) => {
    const sort = perPhaseCount[item.phase] ?? 0;
    perPhaseCount[item.phase] = sort + 1;
    return {
      phase: item.phase,
      category: item.category,
      title: item.title,
      provider: item.provider ?? null,
      status: 'todo',
      sort,
    };
  });
}

export function safeExternalHref(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function groupResourcesByPhase(
  resources: readonly Resource[],
): Record<PhaseNumber, Resource[]> {
  const grouped: Record<PhaseNumber, Resource[]> = { 1: [], 2: [], 3: [], 4: [] };
  for (const item of resources) {
    const phase = (item.phase >= 1 && item.phase <= 4 ? item.phase : 1) as PhaseNumber;
    grouped[phase].push(item);
  }
  for (const phase of [1, 2, 3, 4] as const) {
    grouped[phase].sort((a, b) => a.sort - b.sort || a.created_at.localeCompare(b.created_at));
  }
  return grouped;
}

export function groupStepsByResource(
  steps: readonly ResourceStep[],
): Record<string, ResourceStep[]> {
  const map: Record<string, ResourceStep[]> = {};
  for (const step of steps) {
    const list = map[step.resource_id] ?? [];
    list.push(step);
    map[step.resource_id] = list;
  }
  for (const key of Object.keys(map)) {
    map[key].sort((a, b) => a.sort - b.sort);
  }
  return map;
}

export function computeStepProgress(steps: readonly ResourceStep[]): {
  done: number;
  total: number;
  pct: number;
} {
  const total = steps.length;
  if (total === 0) return { done: 0, total: 0, pct: 0 };
  const done = steps.filter((s) => s.done).length;
  return { done, total, pct: Math.round((done / total) * 100) };
}

export function computeMinutesByResource(
  sessions: readonly StudySession[],
): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const s of sessions) {
    if (!s.resource_id) continue;
    totals[s.resource_id] = (totals[s.resource_id] ?? 0) + s.minutes;
  }
  return totals;
}

export function getReorderSwap<T extends { id: string; sort: number }>(
  orderedItems: readonly T[],
  id: string,
  direction: 'up' | 'down',
): [{ id: string; sort: number }, { id: string; sort: number }] | null {
  const index = orderedItems.findIndex((item) => item.id === id);
  if (index < 0) return null;
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= orderedItems.length) return null;

  const current = orderedItems[index];
  const neighbor = orderedItems[targetIndex];
  const currentSort = current.sort === neighbor.sort ? index : current.sort;
  const neighborSort = current.sort === neighbor.sort ? targetIndex : neighbor.sort;

  return [
    { id: current.id, sort: neighborSort },
    { id: neighbor.id, sort: currentSort },
  ];
}

export function formatResourceError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? '');
  const limitMatch = message.match(/Active limit reached \((\d+)\)/i);
  if (limitMatch) {
    return `Active limit reached (${limitMatch[1]}). Pause or finish an active resource first.`;
  }
  return message.trim().length > 0 ? message : 'Could not update resource.';
}

const SEED_IMPORTED_PREFIX = 'learnflow-seed-imported:';

export function hasSeedImported(userId: string): boolean {
  try {
    return window.localStorage.getItem(`${SEED_IMPORTED_PREFIX}${userId}`) === 'true';
  } catch {
    return false;
  }
}

export function markSeedImported(userId: string): void {
  try {
    window.localStorage.setItem(`${SEED_IMPORTED_PREFIX}${userId}`, 'true');
  } catch {
    // Ignore restricted localStorage environments
  }
}

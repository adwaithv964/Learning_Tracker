import { z } from 'zod';

export const TODAY_CARD_IDS = ['quick_capture', 'priorities', 'pomodoro', 'review_due'] as const;
export type TodayCardId = (typeof TODAY_CARD_IDS)[number];

export const todayCardIdSchema = z.enum(TODAY_CARD_IDS);

export const todayCardLayoutItemSchema = z.object({
  id: todayCardIdSchema,
  visible: z.boolean(),
});

export type TodayCardLayoutItem = z.infer<typeof todayCardLayoutItemSchema>;

export const TODAY_CARD_LABELS: Record<TodayCardId, string> = {
  quick_capture: 'Quick capture',
  priorities: 'Top 3 priorities',
  pomodoro: 'Pomodoro',
  review_due: 'Review due',
};

export const DEFAULT_TODAY_LAYOUT: readonly TodayCardLayoutItem[] = [
  { id: 'quick_capture', visible: true },
  { id: 'priorities', visible: true },
  { id: 'pomodoro', visible: true },
  { id: 'review_due', visible: true },
];

export function resetTodayLayout(): TodayCardLayoutItem[] {
  return DEFAULT_TODAY_LAYOUT.map((item) => ({ ...item }));
}

export function resolveTodayLayout(raw: unknown): TodayCardLayoutItem[] {
  if (!Array.isArray(raw)) {
    return resetTodayLayout();
  }

  const seen = new Set<TodayCardId>();
  const result: TodayCardLayoutItem[] = [];

  for (const entry of raw) {
    const parsed = todayCardLayoutItemSchema.safeParse(entry);
    if (!parsed.success || seen.has(parsed.data.id)) continue;
    seen.add(parsed.data.id);
    result.push({ id: parsed.data.id, visible: parsed.data.visible });
  }

  for (const def of DEFAULT_TODAY_LAYOUT) {
    if (!seen.has(def.id)) {
      result.push({ ...def });
    }
  }

  return result;
}

export function toggleTodayCardVisibility(
  layout: readonly TodayCardLayoutItem[],
  cardId: TodayCardId,
): TodayCardLayoutItem[] {
  return resolveTodayLayout(layout).map((item) =>
    item.id === cardId ? { ...item, visible: !item.visible } : item,
  );
}

export function moveTodayCard(
  layout: readonly TodayCardLayoutItem[],
  cardId: TodayCardId,
  direction: 'up' | 'down',
): TodayCardLayoutItem[] {
  const items = resolveTodayLayout(layout);
  const idx = items.findIndex((item) => item.id === cardId);
  if (idx === -1) return items;

  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= items.length) return items;

  const next = items.map((item) => ({ ...item }));
  const current = next[idx];
  next[idx] = next[targetIdx];
  next[targetIdx] = current;
  return next;
}

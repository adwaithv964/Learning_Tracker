import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TODAY_LAYOUT,
  moveTodayCard,
  resetTodayLayout,
  resolveTodayLayout,
  toggleTodayCardVisibility,
} from './todayLayout';

describe('todayLayout logic', () => {
  it('returns the default order when stored layout is null or invalid', () => {
    expect(resolveTodayLayout(null)).toEqual(DEFAULT_TODAY_LAYOUT);
    expect(resolveTodayLayout(undefined)).toEqual(DEFAULT_TODAY_LAYOUT);
    expect(resolveTodayLayout('bad')).toEqual(DEFAULT_TODAY_LAYOUT);
    expect(resolveTodayLayout([{ id: 'unknown', visible: false }])).toEqual(DEFAULT_TODAY_LAYOUT);
  });

  it('preserves valid custom order/visibility, deduplicates, and appends missing cards', () => {
    const resolved = resolveTodayLayout([
      { id: 'pomodoro', visible: false },
      { id: 'pomodoro', visible: true },
      { id: 'quick_capture', visible: true },
    ]);

    expect(resolved).toEqual([
      { id: 'pomodoro', visible: false },
      { id: 'quick_capture', visible: true },
      { id: 'priorities', visible: true },
      { id: 'review_due', visible: true },
    ]);
  });

  it('toggles visibility, moves cards up/down safely, and resets to default', () => {
    const hidden = toggleTodayCardVisibility(DEFAULT_TODAY_LAYOUT, 'pomodoro');
    expect(hidden.find((c) => c.id === 'pomodoro')?.visible).toBe(false);

    const movedUp = moveTodayCard(hidden, 'pomodoro', 'up');
    expect(movedUp.map((c) => c.id)).toEqual([
      'quick_capture',
      'pomodoro',
      'priorities',
      'review_due',
    ]);

    // Boundary move is a no-op
    expect(moveTodayCard(movedUp, 'quick_capture', 'up')).toEqual(movedUp);
    expect(moveTodayCard(movedUp, 'review_due', 'down')).toEqual(movedUp);

    expect(resetTodayLayout()).toEqual(DEFAULT_TODAY_LAYOUT);
  });
});

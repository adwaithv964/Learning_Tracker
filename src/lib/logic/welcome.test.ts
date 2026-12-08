import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearWelcomeDismissed,
  dismissWelcome,
  hasDismissedWelcome,
  isFirstRunEmptyWorkspace,
} from './welcome';

describe('welcome first-run helpers', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists and clears dismissal per user in localStorage', () => {
    expect(hasDismissedWelcome('user-1')).toBe(false);
    dismissWelcome('user-1');
    expect(hasDismissedWelcome('user-1')).toBe(true);
    expect(hasDismissedWelcome('user-2')).toBe(false);
    clearWelcomeDismissed('user-1');
    expect(hasDismissedWelcome('user-1')).toBe(false);
  });

  it('detects when a workspace has no data yet', () => {
    expect(
      isFirstRunEmptyWorkspace({
        hasPlan: false,
        taskCount: 0,
        resourceCount: 0,
        statsCount: 0,
        dueCount: 0,
        todayMinutes: 0,
      }),
    ).toBe(true);

    expect(
      isFirstRunEmptyWorkspace({
        hasPlan: false,
        taskCount: 0,
        resourceCount: 1,
        statsCount: 0,
        dueCount: 0,
        todayMinutes: 0,
      }),
    ).toBe(false);
  });
});

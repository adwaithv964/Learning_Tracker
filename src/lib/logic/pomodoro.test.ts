import { describe, expect, it } from 'vitest';
import {
  BREAK_MINUTES,
  completeIfExpired,
  createInitialPomodoroState,
  FOCUS_MINUTES,
  formatTimerMmSs,
  getRemainingMs,
  isEveningReviewWindow,
  pausePomodoro,
  resetPomodoro,
  startPomodoro,
} from './pomodoro';

describe('pomodoro timer logic', () => {
  it('computes accurate remaining time from timestamps across background delays', () => {
    const t0 = 1_000_000;
    const started = startPomodoro(createInitialPomodoroState(), t0);

    // Jump forward 12 minutes as if tab was backgrounded
    const t12 = t0 + 12 * 60_000;
    expect(getRemainingMs(started, t12)).toBe(13 * 60_000);
    expect(formatTimerMmSs(getRemainingMs(started, t12))).toBe('13:00');

    const paused = pausePomodoro(started, t12);
    expect(paused.status).toBe('paused');
    expect(getRemainingMs(paused, t12 + 300_000)).toBe(13 * 60_000);
  });

  it('completes focus block once and switches to 5-minute break', () => {
    const t0 = 5_000_000;
    const started = startPomodoro(createInitialPomodoroState(), t0);
    const end = t0 + FOCUS_MINUTES * 60_000;

    expect(completeIfExpired(started, end - 1000).completedFocusMinutes).toBeNull();

    const completed = completeIfExpired(started, end);
    expect(completed.completedFocusMinutes).toBe(FOCUS_MINUTES);
    expect(completed.nextState.phase).toBe('break');
    expect(completed.nextState.status).toBe('idle');
    expect(completed.nextState.remainingMs).toBe(BREAK_MINUTES * 60_000);

    // Calling completeIfExpired again on idle break does not double-log
    expect(completeIfExpired(completed.nextState, end + 1000).completedFocusMinutes).toBeNull();
  });

  it('completes break block and resets cleanly to focus', () => {
    const t0 = 1_000;
    const breakState = startPomodoro(resetPomodoro(createInitialPomodoroState(), 'break'), t0);
    const done = completeIfExpired(breakState, t0 + BREAK_MINUTES * 60_000);

    expect(done.completedFocusMinutes).toBeNull();
    expect(done.nextState.phase).toBe('focus');
    expect(done.nextState.remainingMs).toBe(FOCUS_MINUTES * 60_000);
  });

  it('checks evening review window in user timezone', () => {
    // 14:29 UTC = 19:59 IST; 14:30 UTC = 20:00 IST
    expect(isEveningReviewWindow('Asia/Kolkata', new Date('2026-12-07T14:29:00Z'))).toBe(false);
    expect(isEveningReviewWindow('Asia/Kolkata', new Date('2026-12-07T14:30:00Z'))).toBe(true);
  });
});

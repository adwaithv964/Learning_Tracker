import { z } from 'zod';
import { currentHourMinuteInTimezone } from '../date';

export const FOCUS_MINUTES = 25;
export const MIN_POMODORO_MINUTES = 5;
export const MAX_POMODORO_MINUTES = 60;
export const POMODORO_STEP_MINUTES = 5;
export const POMODORO_PRESETS = [15, 25, 45, 60] as const;
export const BREAK_MINUTES = 5;
export const EVENING_REVIEW_HOUR = 20;

export type PomodoroPhase = 'focus' | 'break';
export type PomodoroStatus = 'idle' | 'running' | 'paused';

export function clampPomodoroMinutes(minutes: number): number {
  if (!Number.isFinite(minutes)) return FOCUS_MINUTES;
  const clamped = Math.max(MIN_POMODORO_MINUTES, Math.min(MAX_POMODORO_MINUTES, minutes));
  const stepped = Math.round(clamped / POMODORO_STEP_MINUTES) * POMODORO_STEP_MINUTES;
  return Math.max(MIN_POMODORO_MINUTES, Math.min(MAX_POMODORO_MINUTES, stepped));
}

export const pomodoroStateSchema = z.object({
  phase: z.enum(['focus', 'break']),
  status: z.enum(['idle', 'running', 'paused']),
  targetEndMs: z.number().nullable(),
  remainingMs: z.number().min(0),
  focusMinutes: z.number().int().min(MIN_POMODORO_MINUTES).max(MAX_POMODORO_MINUTES).default(FOCUS_MINUTES),
  taskId: z.string().nullable(),
  resourceId: z.string().nullable(),
});

export type PomodoroState = z.infer<typeof pomodoroStateSchema>;

export function durationMsForPhase(
  phase: PomodoroPhase,
  focusMinutes = FOCUS_MINUTES,
): number {
  return (phase === 'focus' ? clampPomodoroMinutes(focusMinutes) : BREAK_MINUTES) * 60_000;
}

export function createInitialPomodoroState(focusMinutes = FOCUS_MINUTES): PomodoroState {
  const safeMinutes = clampPomodoroMinutes(focusMinutes);
  return {
    phase: 'focus',
    status: 'idle',
    targetEndMs: null,
    remainingMs: durationMsForPhase('focus', safeMinutes),
    focusMinutes: safeMinutes,
    taskId: null,
    resourceId: null,
  };
}

export function getRemainingMs(state: PomodoroState, nowMs: number): number {
  if (state.status === 'running' && state.targetEndMs !== null) {
    return Math.max(0, state.targetEndMs - nowMs);
  }
  return Math.max(0, state.remainingMs);
}

export function startPomodoro(state: PomodoroState, nowMs: number): PomodoroState {
  if (state.status === 'running') return state;
  const rem =
    state.remainingMs > 0
      ? state.remainingMs
      : durationMsForPhase(state.phase, state.focusMinutes);
  return {
    ...state,
    status: 'running',
    targetEndMs: nowMs + rem,
    remainingMs: rem,
  };
}

export function pausePomodoro(state: PomodoroState, nowMs: number): PomodoroState {
  if (state.status !== 'running') return state;
  return {
    ...state,
    status: 'paused',
    targetEndMs: null,
    remainingMs: getRemainingMs(state, nowMs),
  };
}

export function resetPomodoro(state: PomodoroState, phase = state.phase): PomodoroState {
  return {
    ...state,
    phase,
    status: 'idle',
    targetEndMs: null,
    remainingMs: durationMsForPhase(phase, state.focusMinutes),
  };
}

export function setPomodoroFocusMinutes(
  state: PomodoroState,
  nextMinutes: number,
): PomodoroState {
  if (state.status === 'running') return state;
  const focusMinutes = clampPomodoroMinutes(nextMinutes);
  if (state.phase === 'focus') {
    return {
      ...state,
      status: 'idle',
      targetEndMs: null,
      focusMinutes,
      remainingMs: durationMsForPhase('focus', focusMinutes),
    };
  }
  return {
    ...state,
    focusMinutes,
  };
}

export function completeIfExpired(
  state: PomodoroState,
  nowMs: number,
): { nextState: PomodoroState; completedFocusMinutes: number | null } {
  if (state.status !== 'running' || state.targetEndMs === null || nowMs < state.targetEndMs) {
    return { nextState: state, completedFocusMinutes: null };
  }

  if (state.phase === 'focus') {
    return {
      nextState: resetPomodoro(state, 'break'),
      completedFocusMinutes: state.focusMinutes,
    };
  }

  return {
    nextState: resetPomodoro(state, 'focus'),
    completedFocusMinutes: null,
  };
}

export function formatTimerMmSs(remainingMs: number): string {
  const totalSeconds = Math.ceil(Math.max(0, remainingMs) / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function isEveningReviewWindow(timezone: string, now = new Date()): boolean {
  return currentHourMinuteInTimezone(timezone, now).hour >= EVENING_REVIEW_HOUR;
}

const STORAGE_PREFIX = 'learnflow-pomodoro:';

export function loadPomodoroState(
  userId: string,
  defaultFocusMinutes = FOCUS_MINUTES,
): PomodoroState {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    if (!raw) return createInitialPomodoroState(defaultFocusMinutes);
    const parsed = pomodoroStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : createInitialPomodoroState(defaultFocusMinutes);
  } catch {
    return createInitialPomodoroState(defaultFocusMinutes);
  }
}

export function savePomodoroState(userId: string, state: PomodoroState): void {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${userId}`, JSON.stringify(state));
  } catch {
    // Ignore storage restriction errors
  }
}

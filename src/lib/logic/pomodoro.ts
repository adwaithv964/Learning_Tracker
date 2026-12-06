import { z } from 'zod';
import { currentHourMinuteInTimezone } from '../date';

export const FOCUS_MINUTES = 25;
export const BREAK_MINUTES = 5;
export const EVENING_REVIEW_HOUR = 20;

export type PomodoroPhase = 'focus' | 'break';
export type PomodoroStatus = 'idle' | 'running' | 'paused';

export const pomodoroStateSchema = z.object({
  phase: z.enum(['focus', 'break']),
  status: z.enum(['idle', 'running', 'paused']),
  targetEndMs: z.number().nullable(),
  remainingMs: z.number().min(0),
  taskId: z.string().nullable(),
  resourceId: z.string().nullable(),
});

export type PomodoroState = z.infer<typeof pomodoroStateSchema>;

export function durationMsForPhase(phase: PomodoroPhase): number {
  return (phase === 'focus' ? FOCUS_MINUTES : BREAK_MINUTES) * 60_000;
}

export function createInitialPomodoroState(): PomodoroState {
  return {
    phase: 'focus',
    status: 'idle',
    targetEndMs: null,
    remainingMs: durationMsForPhase('focus'),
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
  const rem = state.remainingMs > 0 ? state.remainingMs : durationMsForPhase(state.phase);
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
    remainingMs: durationMsForPhase(phase),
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
      completedFocusMinutes: FOCUS_MINUTES,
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

export function loadPomodoroState(userId: string): PomodoroState {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    if (!raw) return createInitialPomodoroState();
    const parsed = pomodoroStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : createInitialPomodoroState();
  } catch {
    return createInitialPomodoroState();
  }
}

export function savePomodoroState(userId: string, state: PomodoroState): void {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${userId}`, JSON.stringify(state));
  } catch {
    // Ignore storage restriction errors
  }
}

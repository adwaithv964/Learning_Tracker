import { useEffect, useRef, useState } from 'react';
import {
  clampPomodoroMinutes,
  completeIfExpired,
  FOCUS_MINUTES,
  getRemainingMs,
  loadPomodoroState,
  pausePomodoro,
  resetPomodoro,
  savePomodoroState,
  setPomodoroFocusMinutes,
  startPomodoro,
  type PomodoroState,
} from '../../lib/logic/pomodoro';

export function usePomodoroTimer(
  userId: string,
  preferredFocusMinutes: number | undefined,
  onCompleteFocus: (payload: {
    minutes: number;
    kind: 'pomodoro';
    task_id: string | null;
    resource_id: string | null;
  }) => Promise<void>,
) {
  const [state, setState] = useState<PomodoroState>(() =>
    loadPomodoroState(userId, preferredFocusMinutes ?? FOCUS_MINUTES),
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const stateRef = useRef(state);
  const onCompleteRef = useRef(onCompleteFocus);
  stateRef.current = state;
  onCompleteRef.current = onCompleteFocus;

  useEffect(() => {
    if (preferredFocusMinutes === undefined) return;
    const safeMinutes = clampPomodoroMinutes(preferredFocusMinutes);
    setState((prev) => {
      if (prev.status !== 'idle' || prev.focusMinutes === safeMinutes) return prev;
      return setPomodoroFocusMinutes(prev, safeMinutes);
    });
  }, [preferredFocusMinutes]);

  useEffect(() => {
    savePomodoroState(userId, state);
  }, [userId, state]);

  useEffect(() => {
    if (state.status !== 'running') return;
    const sync = () => {
      const now = Date.now();
      setNowMs(now);
      const { nextState, completedFocusMinutes } = completeIfExpired(stateRef.current, now);
      if (nextState !== stateRef.current) {
        setState(nextState);
        if (completedFocusMinutes !== null) {
          void onCompleteRef.current({
            minutes: completedFocusMinutes,
            kind: 'pomodoro',
            task_id: stateRef.current.taskId,
            resource_id: stateRef.current.resourceId,
          });
        }
      }
    };
    sync();
    const id = window.setInterval(sync, 1000);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [state.status]);

  return {
    state,
    remainingMs: getRemainingMs(state, nowMs),
    start: () => {
      const now = Date.now();
      setNowMs(now);
      setState((prev) => startPomodoro(prev, now));
    },
    pause: () => setState((prev) => pausePomodoro(prev, Date.now())),
    reset: () => setState((prev) => resetPomodoro(prev)),
    changeFocusMinutes: (minutes: number) =>
      setState((prev) => setPomodoroFocusMinutes(prev, minutes)),
    selectTask: (taskId: string | null, resourceId: string | null) =>
      setState((prev) => ({ ...prev, taskId, resourceId })),
  };
}

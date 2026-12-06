import { useEffect, useRef, useState } from 'react';
import {
  completeIfExpired,
  getRemainingMs,
  loadPomodoroState,
  pausePomodoro,
  resetPomodoro,
  savePomodoroState,
  startPomodoro,
  type PomodoroState,
} from '../../lib/logic/pomodoro';

export function usePomodoroTimer(
  userId: string,
  onCompleteFocus: (payload: {
    minutes: number;
    kind: 'pomodoro';
    task_id: string | null;
    resource_id: string | null;
  }) => Promise<void>,
) {
  const [state, setState] = useState<PomodoroState>(() => loadPomodoroState(userId));
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const stateRef = useRef(state);
  const onCompleteRef = useRef(onCompleteFocus);
  stateRef.current = state;
  onCompleteRef.current = onCompleteFocus;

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
    selectTask: (taskId: string | null, resourceId: string | null) =>
      setState((prev) => ({ ...prev, taskId, resourceId })),
  };
}

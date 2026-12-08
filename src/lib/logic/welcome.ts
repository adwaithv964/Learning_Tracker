const WELCOME_DISMISSED_PREFIX = 'learnflow-welcome-dismissed:';

export function hasDismissedWelcome(userId: string): boolean {
  if (!userId) return false;
  try {
    return window.localStorage.getItem(`${WELCOME_DISMISSED_PREFIX}${userId}`) === 'true';
  } catch {
    return false;
  }
}

export function dismissWelcome(userId: string): void {
  if (!userId) return;
  try {
    window.localStorage.setItem(`${WELCOME_DISMISSED_PREFIX}${userId}`, 'true');
  } catch {
    // Ignore restricted localStorage environments
  }
}

export function clearWelcomeDismissed(userId: string): void {
  if (!userId) return;
  try {
    window.localStorage.removeItem(`${WELCOME_DISMISSED_PREFIX}${userId}`);
  } catch {
    // Ignore restricted localStorage environments
  }
}

export interface EmptyWorkspaceSnapshot {
  hasPlan: boolean;
  taskCount: number;
  resourceCount: number;
  statsCount: number;
  dueCount: number;
  todayMinutes: number;
}

export function isFirstRunEmptyWorkspace(snapshot: EmptyWorkspaceSnapshot): boolean {
  return (
    !snapshot.hasPlan &&
    snapshot.taskCount === 0 &&
    snapshot.resourceCount === 0 &&
    snapshot.statsCount === 0 &&
    snapshot.dueCount === 0 &&
    snapshot.todayMinutes === 0
  );
}

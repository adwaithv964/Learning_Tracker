import type { Task } from '../db/tasks';

export const MAX_QUICK_TITLE_LENGTH = 200;

export function normalizeQuickTitle(raw: string): string {
  return raw.trim().slice(0, MAX_QUICK_TITLE_LENGTH);
}

export function partitionTodayTasks(tasks: readonly Task[]): {
  plannedTasks: Task[];
  quickTasks: Task[];
} {
  const plannedTasks: Task[] = [];
  const quickTasks: Task[] = [];

  for (const task of tasks) {
    if (task.status === 'moved') continue;
    if (task.source === 'quick') {
      quickTasks.push(task);
    } else {
      plannedTasks.push(task);
    }
  }

  return { plannedTasks, quickTasks };
}

export function partitionNightlyTasks(tasks: readonly Task[]): {
  reviewTasks: Task[];
  alsoDoneToday: Task[];
} {
  const reviewTasks: Task[] = [];
  const alsoDoneToday: Task[] = [];

  for (const task of tasks) {
    if (task.source === 'quick' && task.status === 'done') {
      alsoDoneToday.push(task);
    } else {
      reviewTasks.push(task);
    }
  }

  return { reviewTasks, alsoDoneToday };
}

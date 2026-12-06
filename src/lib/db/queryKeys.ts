import type { IsoDate } from '../date';

export const dbKeys = {
  userSettings: (userId: string) => ['user_settings', userId] as const,
  resources: (userId: string) => ['resources', userId] as const,
  resourceSteps: (userId: string, resourceId?: string) =>
    resourceId
      ? (['resource_steps', userId, resourceId] as const)
      : (['resource_steps', userId] as const),
  dailyPlan: (userId: string, planDate: IsoDate) => ['daily_plans', userId, planDate] as const,
  dailyPlansRange: (userId: string, fromDate: IsoDate, toDate: IsoDate) =>
    ['daily_plans', userId, 'range', fromDate, toDate] as const,
  tasksByDate: (userId: string, planDate: IsoDate) => ['tasks', userId, planDate] as const,
  tasksRange: (userId: string, fromDate: IsoDate, toDate: IsoDate) =>
    ['tasks', userId, 'range', fromDate, toDate] as const,
  sessionsByDate: (userId: string, sessionDate: IsoDate) =>
    ['study_sessions', userId, sessionDate] as const,
  sessionsAll: (userId: string) => ['study_sessions', userId, 'all'] as const,
  sessionsRange: (userId: string, fromDate: IsoDate, toDate: IsoDate) =>
    ['study_sessions', userId, 'range', fromDate, toDate] as const,
  dueCards: (userId: string, today: IsoDate) => ['review_cards', userId, 'due', today] as const,
  allCards: (userId: string) => ['review_cards', userId, 'all'] as const,
  reviewLogsRange: (userId: string, fromDate: IsoDate, toDate: IsoDate) =>
    ['review_logs', userId, 'range', fromDate, toDate] as const,
  habits: (userId: string) => ['habits', userId] as const,
  habitLogsRange: (userId: string, fromDate: IsoDate, toDate: IsoDate) =>
    ['habit_logs', userId, 'range', fromDate, toDate] as const,
  pushSubscriptions: (userId: string) => ['push_subscriptions', userId] as const,
  dailyStats: (userId: string, fromDate: IsoDate, toDate: IsoDate) =>
    ['v_daily_stats', userId, fromDate, toDate] as const,
};

import type { ReminderKind } from './reminders';

export interface PushNotificationPayload {
  title: string;
  body: string;
  url: string;
  tag: string;
  kind?: ReminderKind | 'test';
}

const DEFAULT_PAYLOAD: PushNotificationPayload = {
  title: 'LearnFlow reminder',
  body: 'Open LearnFlow to keep your daily loop going.',
  url: '/today',
  tag: 'learnflow-reminder',
};

export function resolveReminderUrl(kind: unknown, explicitUrl?: unknown): string {
  if (typeof explicitUrl === 'string' && explicitUrl.startsWith('/')) {
    return explicitUrl;
  }
  if (kind === 'review') return '/review';
  if (kind === 'plan') return '/plan';
  return '/today';
}

export function parsePushPayload(raw: unknown): PushNotificationPayload {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_PAYLOAD;
  }
  const obj = raw as Record<string, unknown>;
  const kind =
    obj.kind === 'review' || obj.kind === 'plan' || obj.kind === 'test' ? obj.kind : undefined;
  const title =
    typeof obj.title === 'string' && obj.title.trim().length > 0
      ? obj.title.trim()
      : kind === 'review'
        ? 'Review today'
        : kind === 'plan'
          ? 'Plan tomorrow'
          : DEFAULT_PAYLOAD.title;
  const body =
    typeof obj.body === 'string' && obj.body.trim().length > 0
      ? obj.body.trim()
      : DEFAULT_PAYLOAD.body;
  const url = resolveReminderUrl(kind, obj.url);
  const tag =
    typeof obj.tag === 'string' && obj.tag.trim().length > 0
      ? obj.tag.trim()
      : kind
        ? `learnflow-${kind}`
        : DEFAULT_PAYLOAD.tag;

  return { title, body, url, tag, kind };
}

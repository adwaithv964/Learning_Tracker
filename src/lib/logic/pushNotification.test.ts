import { describe, expect, it } from 'vitest';
import { parsePushPayload, resolveReminderUrl } from './pushNotification';

describe('pushNotification helpers', () => {
  it('resolves /review for review reminders and /plan for plan reminders', () => {
    expect(resolveReminderUrl('review')).toBe('/review');
    expect(resolveReminderUrl('plan')).toBe('/plan');
    expect(resolveReminderUrl('unknown')).toBe('/today');
    expect(resolveReminderUrl('review', '/plan')).toBe('/plan');
    expect(resolveReminderUrl('review', 'https://evil.example')).toBe('/review');
  });

  it('parses push JSON payloads safely with defaults', () => {
    expect(parsePushPayload(null)).toEqual({
      title: 'LearnFlow reminder',
      body: 'Open LearnFlow to keep your daily loop going.',
      url: '/today',
      tag: 'learnflow-reminder',
    });

    expect(
      parsePushPayload({
        kind: 'review',
        title: 'Review today',
        body: 'Clear your due cards.',
      }),
    ).toEqual({
      title: 'Review today',
      body: 'Clear your due cards.',
      url: '/review',
      tag: 'learnflow-review',
      kind: 'review',
    });
  });
});

import { useEffect, useState, type FormEvent } from 'react';
import { Bell, BellOff, Send } from 'lucide-react';
import { Button, Card, Chip, Input, Toast } from '../../components/ui';
import type { UserSettings } from '../../lib/db';
import type { PushPermissionState } from '../../lib/push';

export interface NotificationsCardProps {
  settings: UserSettings;
  permission: PushPermissionState;
  subscribed: boolean;
  vapidConfigured: boolean;
  showIosHomeScreenNote: boolean;
  busyAction: string | null;
  onToggleSubscription: () => Promise<void>;
  onSaveTimes: (input: { review_reminder: string; plan_reminder: string }) => Promise<void>;
  onSendTest: () => Promise<void>;
}

function toInputTime(value: string | null, fallback: string): string {
  if (!value) return fallback;
  return value.slice(0, 5);
}

export function NotificationsCard({
  settings,
  permission,
  subscribed,
  vapidConfigured,
  showIosHomeScreenNote,
  busyAction,
  onToggleSubscription,
  onSaveTimes,
  onSendTest,
}: NotificationsCardProps) {
  const [reviewTime, setReviewTime] = useState(toInputTime(settings.review_reminder, '21:00'));
  const [planTime, setPlanTime] = useState(toInputTime(settings.plan_reminder, '21:30'));

  useEffect(() => {
    setReviewTime(toInputTime(settings.review_reminder, '21:00'));
    setPlanTime(toInputTime(settings.plan_reminder, '21:30'));
  }, [settings.review_reminder, settings.plan_reminder]);

  const statusMeta =
    permission === 'unsupported'
      ? { tone: 'neutral' as const, label: 'Unsupported' }
      : permission === 'denied'
        ? { tone: 'danger' as const, label: 'Blocked' }
        : permission === 'granted' && subscribed
          ? { tone: 'success' as const, label: 'Enabled' }
          : { tone: 'neutral' as const, label: 'Off' };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSaveTimes({
      review_reminder: `${reviewTime}:00`,
      plan_reminder: `${planTime}:00`,
    });
  };

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bell size={20} strokeWidth={1.75} className="text-accent shrink-0" aria-hidden="true" />
          <h2 className="text-base font-semibold text-text">Notifications</h2>
        </div>
        <Chip tone={statusMeta.tone}>{statusMeta.label}</Chip>
      </div>

      {permission === 'unsupported' ? (
        <div className="space-y-2">
          <Toast
            tone="info"
            icon={BellOff}
            message={
              showIosHomeScreenNote
                ? 'On iPhone or iPad, add LearnFlow to your Home Screen first (Share -> Add to Home Screen), then open it from the Home Screen to enable notifications.'
                : 'Push notifications are not supported in this browser.'
            }
          />
        </div>
      ) : null}

      {permission === 'denied' ? (
        <Toast
          tone="danger"
          icon={BellOff}
          message="Notifications are blocked in your browser settings. Allow notifications for this site and reload to turn reminders back on."
        />
      ) : null}

      {permission !== 'unsupported' && permission !== 'denied' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-text-muted">
              {subscribed
                ? 'This device receives evening "Review today" and "Plan tomorrow" reminders.'
                : 'Turn on evening push reminders for this device.'}
            </p>
            <Button
              variant={subscribed ? 'secondary' : 'primary'}
              size="sm"
              disabled={busyAction !== null || (!subscribed && !vapidConfigured)}
              onClick={() => void onToggleSubscription()}
            >
              {busyAction === 'push-toggle'
                ? subscribed
                  ? 'Turning off...'
                  : 'Enabling...'
                : subscribed
                  ? 'Disable reminders'
                  : 'Enable reminders'}
            </Button>
          </div>

          {!vapidConfigured && !subscribed ? (
            <Toast
              tone="info"
              message="Push key not configured yet (VITE_VAPID_PUBLIC_KEY). See docs/push-setup.md."
            />
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-3 border-t border-border pt-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Review today reminder"
                type="time"
                value={reviewTime}
                onChange={(e) => setReviewTime(e.target.value)}
                required
              />
              <Input
                label="Plan tomorrow reminder"
                type="time"
                value={planTime}
                onChange={(e) => setPlanTime(e.target.value)}
                required
              />
            </div>
            <p className="text-xs text-text-muted">
              Times run in {settings.timezone}. A reminder is skipped if you already finished that
              step for the day.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={busyAction !== null || !subscribed}
                onClick={() => void onSendTest()}
              >
                <Send size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {busyAction === 'push-test' ? 'Sending...' : 'Send test notification'}
                </span>
              </Button>
              <Button type="submit" variant="secondary" size="sm" disabled={busyAction !== null}>
                {busyAction === 'push-times' ? 'Saving...' : 'Save reminder times'}
              </Button>
            </div>
          </form>
        </>
      ) : null}
    </Card>
  );
}

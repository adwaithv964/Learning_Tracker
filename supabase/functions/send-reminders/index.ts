// @ts-expect-error Deno npm specifier resolved by Supabase Edge runtime
import { createClient } from 'npm:@supabase/supabase-js@2';
// @ts-expect-error Deno npm specifier resolved by Supabase Edge runtime
import webpush from 'npm:web-push@3.6.7';
import {
  evaluateReminderSchedule,
  shouldSkipPlanReminder,
  shouldSkipReviewReminder,
  type ReminderKind,
} from './schedule.ts';

declare const Deno: {
  env: { get(key: string): string | undefined };
  serve(handler: (req: Request) => Promise<Response> | Response): void;
};

interface PushSubRow {
  id: string;
  user_id: string;
  endpoint: string;
  keys: { p256dh?: string; auth?: string };
}

interface UserSettingsRow {
  user_id: string;
  timezone: string;
  review_reminder: string | null;
  plan_reminder: string | null;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

function getPushStatusCode(err: unknown): number | null {
  if (typeof err === 'object' && err !== null && 'statusCode' in err) {
    const code = (err as { statusCode: unknown }).statusCode;
    return typeof code === 'number' ? code : null;
  }
  return null;
}

async function deliverToSubscriptions(
  subs: readonly PushSubRow[],
  payload: Record<string, unknown>,
  deleteSub: (id: string) => Promise<void>,
): Promise<{ sent: number; removedIds: string[] }> {
  let sent = 0;
  const removedIds: string[] = [];
  const serialized = JSON.stringify(payload);

  for (const sub of subs) {
    if (!sub.keys?.p256dh || !sub.keys?.auth) continue;
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
        },
        serialized,
        { TTL: 3600, urgency: 'high' },
      );
      sent += 1;
    } catch (err) {
      const status = getPushStatusCode(err);
      if (status === 404 || status === 410) {
        await deleteSub(sub.id);
        removedIds.push(sub.id);
      }
    }
  }

  return { sent, removedIds };
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
  const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';
  const vapidSubject = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:admin@learnflow.app';
  const cronSecret = Deno.env.get('CRON_SECRET') ?? '';

  if (!supabaseUrl || !serviceRoleKey || !vapidPublicKey || !vapidPrivateKey) {
    return jsonResponse({ error: 'Push reminder secrets are not configured.' }, 500);
  }

  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  let requestBody: { test?: boolean } = {};
  try {
    const text = await req.text();
    if (text) requestBody = JSON.parse(text) as { test?: boolean };
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  const deleteSubscriptionById = async (id: string) => {
    await admin.from('push_subscriptions').delete().eq('id', id);
  };

  if (requestBody.test === true) {
    if (!token) return jsonResponse({ error: 'Missing authorization token.' }, 401);
    const { data: userData, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !userData?.user) {
      return jsonResponse({ error: 'Invalid session token.' }, 401);
    }

    const { data: userSubs, error: subErr } = await admin
      .from('push_subscriptions')
      .select('id, user_id, endpoint, keys')
      .eq('user_id', userData.user.id);

    if (subErr) return jsonResponse({ error: subErr.message }, 500);
    if (!userSubs || userSubs.length === 0) {
      return jsonResponse({ error: 'Enable notifications on this device first.' }, 400);
    }

    const result = await deliverToSubscriptions(
      userSubs as PushSubRow[],
      {
        kind: 'test',
        title: 'LearnFlow test reminder',
        body: 'Push reminders are working on this device.',
        url: '/today',
        tag: 'learnflow-test',
      },
      deleteSubscriptionById,
    );

    return jsonResponse({ sent: result.sent, removed: result.removedIds.length });
  }

  const expectedToken = cronSecret || serviceRoleKey;
  if (!token || token !== expectedToken) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const { data: allSubs, error: allSubsErr } = await admin
    .from('push_subscriptions')
    .select('id, user_id, endpoint, keys');

  if (allSubsErr) {
    return jsonResponse({ error: allSubsErr.message }, 500);
  }

  const subsByUser = new Map<string, PushSubRow[]>();
  for (const row of (allSubs ?? []) as PushSubRow[]) {
    const list = subsByUser.get(row.user_id) ?? [];
    list.push(row);
    subsByUser.set(row.user_id, list);
  }

  const userIds = Array.from(subsByUser.keys());
  if (userIds.length === 0) {
    return jsonResponse({ checkedUsers: 0, sent: 0, removed: 0 });
  }

  const { data: settingsRows, error: settingsErr } = await admin
    .from('user_settings')
    .select('user_id, timezone, review_reminder, plan_reminder')
    .in('user_id', userIds);

  if (settingsErr) {
    return jsonResponse({ error: settingsErr.message }, 500);
  }

  const now = new Date();
  let totalSent = 0;
  let totalRemoved = 0;

  for (const settings of (settingsRows ?? []) as UserSettingsRow[]) {
    let userSubs = subsByUser.get(settings.user_id) ?? [];
    if (userSubs.length === 0) continue;

    const checks: Array<{
      kind: ReminderKind;
      schedule: ReturnType<typeof evaluateReminderSchedule>;
      payload: Record<string, unknown>;
    }> = [
      {
        kind: 'review',
        schedule: evaluateReminderSchedule({
          reminderTime: settings.review_reminder,
          timezone: settings.timezone,
          now,
          windowMinutes: 5,
        }),
        payload: {
          kind: 'review',
          title: 'Review today',
          body: 'Take 2 minutes to review your day and clear due cards.',
          url: '/review',
          tag: 'learnflow-review',
        },
      },
      {
        kind: 'plan',
        schedule: evaluateReminderSchedule({
          reminderTime: settings.plan_reminder,
          timezone: settings.timezone,
          now,
          windowMinutes: 5,
        }),
        payload: {
          kind: 'plan',
          title: 'Plan tomorrow',
          body: 'Pick up to 3 priorities and tomorrow’s study blocks.',
          url: '/plan',
          tag: 'learnflow-plan',
        },
      },
    ];

    for (const check of checks) {
      if (!check.schedule.due) continue;

      const { data: existingLog } = await admin
        .from('reminder_log')
        .select('id')
        .eq('user_id', settings.user_id)
        .eq('reminder_kind', check.kind)
        .eq('reminder_date', check.schedule.reminderDate)
        .maybeSingle();

      if (existingLog) continue;

      if (check.kind === 'review') {
        const { data: todayPlan } = await admin
          .from('daily_plans')
          .select('reviewed_at')
          .eq('user_id', settings.user_id)
          .eq('plan_date', check.schedule.reminderDate)
          .maybeSingle();

        if (shouldSkipReviewReminder(todayPlan as { reviewed_at: string | null } | null)) {
          continue;
        }
      } else {
        const { data: nextPlan } = await admin
          .from('daily_plans')
          .select('priorities')
          .eq('user_id', settings.user_id)
          .eq('plan_date', check.schedule.nextDate)
          .maybeSingle();

        const { count: nextTasksCount } = await admin
          .from('tasks')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', settings.user_id)
          .eq('plan_date', check.schedule.nextDate);

        if (
          shouldSkipPlanReminder(
            nextPlan as { priorities?: readonly string[] } | null,
            nextTasksCount ?? 0,
          )
        ) {
          continue;
        }
      }

      const result = await deliverToSubscriptions(userSubs, check.payload, deleteSubscriptionById);
      totalSent += result.sent;
      totalRemoved += result.removedIds.length;
      if (result.removedIds.length > 0) {
        const removedSet = new Set(result.removedIds);
        userSubs = userSubs.filter((sub) => !removedSet.has(sub.id));
      }

      if (result.sent > 0) {
        await admin.from('reminder_log').upsert(
          {
            user_id: settings.user_id,
            reminder_kind: check.kind,
            reminder_date: check.schedule.reminderDate,
          },
          { onConflict: 'user_id,reminder_kind,reminder_date', ignoreDuplicates: true },
        );
      }
    }
  }

  return jsonResponse({ checkedUsers: userIds.length, sent: totalSent, removed: totalRemoved });
});

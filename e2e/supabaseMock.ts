import type { Page, Route } from '@playwright/test';

type Row = Record<string, unknown>;

const USER_ID = '11111111-1111-4111-8111-111111111111';
const USER_EMAIL = 'learner@example.com';

function createInitialDb(): Record<string, Row[]> {
  return {
    user_settings: [],
    resources: [],
    resource_steps: [],
    daily_plans: [],
    tasks: [],
    study_sessions: [],
    review_cards: [],
    review_logs: [],
    habits: [],
    habit_logs: [],
    push_subscriptions: [],
  };
}

function applyFilters(rows: Row[], params: URLSearchParams): Row[] {
  let result = [...rows];
  for (const [key, val] of params.entries()) {
    if (['select', 'order', 'limit', 'on_conflict'].includes(key)) continue;
    if (val.startsWith('eq.')) {
      const target = val.slice(3);
      result = result.filter((r) => String(r[key]) === target);
    } else if (val.startsWith('lte.')) {
      const target = val.slice(4);
      result = result.filter((r) => String(r[key] ?? '') <= target);
    } else if (val.startsWith('gte.')) {
      const target = val.slice(4);
      result = result.filter((r) => String(r[key] ?? '') >= target);
    } else if (val.startsWith('lt.')) {
      const target = val.slice(3);
      result = result.filter((r) => Number(r[key]) < Number(target));
    } else if (val.startsWith('in.(') && val.endsWith(')')) {
      const items = new Set(val.slice(4, -1).split(','));
      result = result.filter((r) => items.has(String(r[key])));
    }
  }
  const limit = params.get('limit');
  if (limit) result = result.slice(0, Number(limit));
  return result;
}

function buildDailyStats(db: Record<string, Row[]>): Row[] {
  const days = new Set<string>();
  for (const t of db.tasks) days.add(String(t.plan_date));
  for (const s of db.study_sessions) days.add(String(s.session_date));

  return Array.from(days)
    .sort()
    .map((day) => {
      const dayTasks = db.tasks.filter((t) => t.plan_date === day);
      const daySessions = db.study_sessions.filter((s) => s.session_date === day);
      return {
        user_id: USER_ID,
        day,
        minutes: daySessions.reduce((sum, s) => sum + Number(s.minutes ?? 0), 0),
        tasks_done: dayTasks.filter((t) => t.status === 'done').length,
        tasks_total: dayTasks.filter((t) => ['done', 'todo', 'skipped'].includes(String(t.status)))
          .length,
        quick_done: dayTasks.filter((t) => t.status === 'done' && t.source === 'quick').length,
      };
    });
}

function withDefaults(table: string, input: Row): Row {
  const now = new Date().toISOString();
  const base: Row = { user_id: USER_ID, updated_at: now, ...input };
  switch (table) {
    case 'user_settings':
      return {
        theme: 'light',
        timezone: 'Asia/Kolkata',
        max_active: 2,
        plan_reminder: '21:30:00',
        review_reminder: '21:00:00',
        daily_card_limit: 20,
        pomodoro_minutes: 25,
        today_layout: null,
        created_at: now,
        ...base,
      };
    case 'resources':
      return {
        id: input.id ?? crypto.randomUUID(),
        category: 'other',
        provider: null,
        url: null,
        phase: 1,
        status: 'todo',
        notes: null,
        sort: 0,
        done_at: null,
        created_at: now,
        ...base,
      };
    case 'resource_steps':
      return {
        id: input.id ?? crypto.randomUUID(),
        done: false,
        sort: 0,
        ...base,
      };
    case 'daily_plans':
      return {
        id: input.id ?? crypto.randomUUID(),
        priorities: [],
        energy: null,
        focus: null,
        learned: null,
        own_words: null,
        doubts: null,
        reviewed_at: null,
        ...base,
      };
    case 'tasks':
      return {
        id: input.id ?? crypto.randomUUID(),
        resource_id: null,
        planned_start: null,
        planned_minutes: 25,
        status: 'todo',
        done_at: null,
        moved_from: null,
        source: 'planned',
        sort: 0,
        created_at: now,
        ...base,
      };
    case 'study_sessions':
      return {
        id: input.id ?? crypto.randomUUID(),
        resource_id: null,
        task_id: null,
        kind: 'manual',
        created_at: now,
        ...base,
      };
    case 'review_cards':
      return {
        id: input.id ?? crypto.randomUUID(),
        resource_id: null,
        stage: 0,
        last_reviewed: null,
        source_plan_date: null,
        created_at: now,
        ...base,
      };
    case 'review_logs':
      return {
        id: input.id ?? crypto.randomUUID(),
        created_at: now,
        ...base,
      };
    case 'habits':
      return {
        id: input.id ?? crypto.randomUUID(),
        sort: 0,
        archived: false,
        ...base,
      };
    case 'habit_logs':
      return {
        done: true,
        ...base,
      };
    default:
      return { id: input.id ?? crypto.randomUUID(), created_at: now, ...base };
  }
}

export async function installSupabaseMock(page: Page): Promise<void> {
  const db = createInitialDb();
  const mockUser = { id: USER_ID, email: USER_EMAIL, aud: 'authenticated', role: 'authenticated' };

  await page.route('https://e2e-mock.supabase.co/auth/v1/**', async (route: Route) => {
    const req = route.request();
    const url = req.url();
    if (url.includes('/token')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          access_token: 'mock-access-token',
          token_type: 'bearer',
          expires_in: 3600,
          refresh_token: 'mock-refresh-token',
          user: mockUser,
        }),
      });
    }
    if (url.includes('/user')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockUser),
      });
    }
    if (url.includes('/logout')) {
      return route.fulfill({ status: 204, body: '' });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });

  await page.route('https://e2e-mock.supabase.co/rest/v1/**', async (route: Route) => {
    const req = route.request();
    const parsedUrl = new URL(req.url());
    const table = parsedUrl.pathname.replace('/rest/v1/', '');
    const accept = (await req.headerValue('accept')) ?? '';
    const prefer = (await req.headerValue('prefer')) ?? '';
    const wantsSingle = accept.includes('application/vnd.pgrst.object+json');
    const method = req.method();

    if (method === 'GET') {
      const source = table === 'v_daily_stats' ? buildDailyStats(db) : (db[table] ?? []);
      const filtered = applyFilters(source, parsedUrl.searchParams);
      if (wantsSingle) {
        if (filtered.length === 0) {
          return route.fulfill({
            status: 406,
            contentType: 'application/json',
            body: JSON.stringify({ code: 'PGRST116', message: 'JSON object requested, 0 rows' }),
          });
        }
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(filtered[0]),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(filtered),
      });
    }

    if (method === 'POST') {
      const raw = req.postDataJSON() as Row | Row[];
      const items = Array.isArray(raw) ? raw : [raw];
      const rows = db[table] ?? [];
      const conflictCols = (parsedUrl.searchParams.get('on_conflict') ?? '')
        .split(',')
        .filter(Boolean);
      const inserted: Row[] = [];

      for (const item of items) {
        const idx =
          conflictCols.length > 0
            ? rows.findIndex((r) =>
                conflictCols.every((c) => String(r[c]) === String(item[c] ?? r[c])),
              )
            : -1;
        if (idx >= 0) {
          if (prefer.includes('resolution=ignore-duplicates')) continue;
          rows[idx] = { ...rows[idx], ...item, updated_at: new Date().toISOString() };
          inserted.push(rows[idx]);
        } else {
          const created = withDefaults(table, item);
          rows.push(created);
          inserted.push(created);
        }
      }
      db[table] = rows;
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify(wantsSingle ? (inserted[0] ?? null) : inserted),
      });
    }

    if (method === 'PATCH') {
      const patch = req.postDataJSON() as Row;
      const rows = db[table] ?? [];
      const matched = new Set(applyFilters(rows, parsedUrl.searchParams));
      const updated: Row[] = [];
      for (let i = 0; i < rows.length; i += 1) {
        if (matched.has(rows[i])) {
          rows[i] = { ...rows[i], ...patch, updated_at: new Date().toISOString() };
          updated.push(rows[i]);
        }
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(wantsSingle ? (updated[0] ?? null) : updated),
      });
    }

    if (method === 'DELETE') {
      const rows = db[table] ?? [];
      const matched = new Set(applyFilters(rows, parsedUrl.searchParams));
      db[table] = rows.filter((r) => !matched.has(r));
      return route.fulfill({ status: 204, body: '' });
    }

    return route.fulfill({ status: 404, body: '' });
  });
}

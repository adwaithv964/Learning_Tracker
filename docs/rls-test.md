# Two-User RLS Verification Script

Run this manual check after applying `supabase/migrations/001_init.sql` in the Supabase SQL Editor and adding `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local`.

## 1. Prerequisites
1. In Supabase Dashboard -> **Authentication -> Providers -> Email**, temporarily switch off **Confirm email** for local testing (see `docs/deploy.md`).
2. Start the app (`pnpm dev`) and open `http://localhost:5173/login`.

## 2. Create User A & Verify `user_settings` Auto-Creation
1. Sign up as **User A** (e.g. `usera@example.com` + password `test-password-1`).
2. Confirm you are redirected to `/today` and that **Settings** shows `usera@example.com`.
3. In Supabase **Table Editor -> `user_settings`**, verify 1 row exists for User A.
4. In Supabase **SQL Editor**, insert sample rows owned by User A (replace `<USER_A_UUID>` with User A's UID from `auth.users`):
   ```sql
   insert into resources (user_id, title, status) values ('<USER_A_UUID>', 'User A Secret Resource', 'active');
   insert into habits (user_id, name) values ('<USER_A_UUID>', 'User A Habit');
   ```
   Copy the created `resource.id` (`<USER_A_RESOURCE_ID>`) and `habit.id` (`<USER_A_HABIT_ID>`).

## 3. Create User B & Verify Isolation
1. In a private/incognito browser window, open `http://localhost:5173/login` and sign up as **User B** (`userb@example.com`).
2. Verify in **Table Editor -> `user_settings`** that User B has their own separate row (`2` rows total).
3. In User B's browser DevTools Console, run the following checks against the Supabase REST API using User B's active session token (replace `<SUPABASE_URL>`, `<ANON_KEY>`, `<USER_B_JWT>`, `<USER_A_RESOURCE_ID>`, `<USER_A_HABIT_ID>`):

```js
const url = '<SUPABASE_URL>';
const key = '<ANON_KEY>';
const jwt = '<USER_B_JWT>'; // from localStorage supabase auth token -> access_token
const headers = { apikey: key, Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' };

// 1) Reading User A's rows must return []
for (const table of [
  'user_settings',
  'resources',
  'resource_steps',
  'daily_plans',
  'tasks',
  'study_sessions',
  'review_cards',
  'review_logs',
  'habits',
  'habit_logs',
  'push_subscriptions',
  'v_daily_stats',
]) {
  const res = await fetch(`${url}/rest/v1/${table}?select=*`, { headers });
  console.log(table, await res.json());
}
// Expected: user_settings shows ONLY User B's single row; all other tables return [].

// 2) Cross-tenant child insert referencing User A's resource_id must fail (403 / 42501 RLS violation)
const badStep = await fetch(`${url}/rest/v1/resource_steps`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ resource_id: '<USER_A_RESOURCE_ID>', title: 'Injected step' }),
});
console.log('cross-tenant resource_steps status:', badStep.status); // Expected: 403

// 3) Cross-tenant habit_logs insert referencing User A's habit_id must fail (403 / 42501)
const badHabitLog = await fetch(`${url}/rest/v1/habit_logs`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ habit_id: '<USER_A_HABIT_ID>', log_date: '2026-12-06', done: true }),
});
console.log('cross-tenant habit_logs status:', badHabitLog.status); // Expected: 403
```

## 4. Sign-Out & Route Protection Check
1. Click **Sign out** on User B's **Settings** page.
2. Confirm you are redirected to `/login`, and navigating directly to `/today` or `/settings` redirects back to `/login`.
3. Clean up the test rows/users before production deployment and re-enable email confirmation.

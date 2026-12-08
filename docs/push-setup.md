# Push Reminders Setup Guide

This guide sets up scheduled evening Web Push reminders (**Review today** and **Plan tomorrow**) backed by Supabase Edge Functions, `pg_cron`, and `pg_net`.

---

## 1. Generate VAPID Keys

Run once locally (nothing is installed permanently):

```powershell
pnpm dlx web-push generate-vapid-keys
```

Save both printed values safely:
- **Public Key**: goes into `VITE_VAPID_PUBLIC_KEY` (client + Cloudflare) and `VAPID_PUBLIC_KEY` (Supabase secret).
- **Private Key**: goes **ONLY** into Supabase secrets (`VAPID_PRIVATE_KEY`). Never commit it or put it in Cloudflare Pages or `.env.local`.

Also generate a random secret string for `CRON_SECRET` (for example in PowerShell):

```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

---

## 2. Apply the Database Migration

Run [`supabase/migrations/002_push_reminders.sql`](../supabase/migrations/002_push_reminders.sql) in the **Supabase Dashboard -> SQL Editor** (or `supabase db push`).

This creates the `reminder_log` table with Row Level Security (`user_id = auth.uid()`). It is strictly additive and backward-compatible with older client bundles.

---

## 3. Set Supabase Edge Function Secrets

Using the Supabase CLI (after `supabase login` and `supabase link --project-ref <your-project-ref>`):

```powershell
supabase secrets set `
  VAPID_PUBLIC_KEY="<your-public-key>" `
  VAPID_PRIVATE_KEY="<your-private-key>" `
  VAPID_SUBJECT="mailto:you@example.com" `
  CRON_SECRET="<your-random-cron-secret>"
```

(`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are automatically available inside Supabase Edge Functions.)

---

## 4. Deploy the `send-reminders` Edge Function

Deploy with `--no-verify-jwt` so `send-reminders` can handle both:
1. Scheduled `pg_cron` calls verified against `CRON_SECRET`, and
2. User-triggered `"Send test notification"` calls verified inside the function via `auth.getUser(token)`.

```powershell
supabase functions deploy send-reminders --no-verify-jwt
```

---

## 5. Schedule the 5-Minute Cron Job (`pg_cron` + `pg_net`)

1. In **Supabase Dashboard -> Database -> Extensions**, enable **`pg_cron`** and **`pg_net`**.
2. Store your project URL and `CRON_SECRET` in **Supabase Vault** (Dashboard -> Integrations/Vault, or SQL Editor), then schedule the job:

```sql
-- 1) Store secrets in Vault (replace placeholders with your real values)
select vault.create_secret('https://<your-project-ref>.supabase.co/functions/v1/send-reminders', 'learnflow_reminders_url');
select vault.create_secret('<your-random-cron-secret>', 'learnflow_cron_secret');

-- 2) Schedule send-reminders every 5 minutes
select cron.schedule(
  'learnflow-send-reminders',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'learnflow_reminders_url'),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'learnflow_cron_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);
```

To inspect scheduled runs later:

```sql
select * from cron.job_run_details order by start_time desc limit 10;
```

---

## 6. Configure the Client Env Var

1. **Local dev**: add `VITE_VAPID_PUBLIC_KEY=<your-public-key>` to `.env.local`.
2. **Cloudflare Pages** (if using Git-connected builds) or **local `.env.local` before `pnpm run deploy`**:
   - Add `VITE_VAPID_PUBLIC_KEY` to **Cloudflare Pages -> learnflow -> Settings -> Environment variables** (Production and Preview).
   - If deploying from your terminal via `pnpm run deploy`, ensure `.env.local` has the production `VITE_VAPID_PUBLIC_KEY` before running:
     ```powershell
     pnpm run deploy
     ```

---

## 7. How to Test

1. Open the deployed app (or `pnpm preview` / installed PWA), sign in, and go to **Settings -> Notifications**.
2. Tap **Enable reminders** and allow notification permission in the browser prompt.
3. Tap **Send test notification**. A notification should appear within a few seconds; tapping it focuses or opens LearnFlow.
4. To test the scheduled cron path:
   - Set **Review today reminder** or **Plan tomorrow reminder** in **Settings -> Notifications** to 2–3 minutes ahead of your current local time and tap **Save reminder times**.
   - Ensure today is not marked reviewed (for review) or tomorrow has no priorities/tasks (for plan).
   - Wait for the next 5-minute cron tick (`*/5 * * * *`)—the notification should arrive once for today, and tapping **Review today** opens `/review` while **Plan tomorrow** opens `/plan`.

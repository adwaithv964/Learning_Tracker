# Architecture

## Recommended stack (simple, free to start)
Browser PWA (React) --HTTPS--> Supabase (Auth, Postgres, Row Level Security, Edge Functions). Static hosting on Cloudflare Pages or Netlify.
No separate backend server to run: Supabase gives login, database and an API. Security is enforced in the database by RLS.

```
Phone / Laptop (PWA)
  React + Vite  <-- service worker (cache assets) -->  Cloudflare Pages / Netlify (static files)
        |
        | supabase-js (HTTPS, JWT)
        v
Supabase: Auth | Postgres (RLS) | Edge Functions (push reminders, scheduled with pg_cron)
```

## Why not Node + MongoDB + Render?
It also works and teaches more backend skills (Express, JWT, Mongo). Trade-offs: more code, you must build auth and security yourself, free hosting tiers may sleep or be limited, and the data is relational (plans -> tasks -> sessions -> cards) so Postgres fits better. Choose it only if learning backend is a goal in itself. The docs/schema.md would become Mongoose models.

## Folder layout
src/app (routes, layout) | src/features/{auth,resources,plan,diary,review,habits,dashboard,settings} | src/lib/db (typed data layer) | src/lib/logic (pure functions + tests) | src/components | public (icons, manifest) | supabase/{migrations,functions}

## Key flows
- Carry-over: tasks of day D with status todo -> insert copies on D+1 with moved_from = original id, set original status 'moved'. Idempotent: never copy twice.
- Review card creation: from a diary entry, "Make cards" turns lines into front/back cards with due_date = tomorrow.
- Active limit: DB trigger rejects a 3rd 'active' resource; UI shows a friendly message.
- Dashboard data: v_daily_stats view + aggregate queries. Streak computed in logic/streak.ts.

## PWA
vite-plugin-pwa: manifest (name, short_name, theme_color, icons 192/512 + maskable), service worker precaching app shell, offline fallback page. Install from Chrome menu "Add to Home screen / Install app". Phase 2: Dexie cache + outbox queue for offline edits, sync on reconnect, last-write-wins per row with updated_at.

## Notifications (phase 2)
Web Push with VAPID keys. Client registers a push subscription and stores it in push_subscriptions. A scheduled Edge Function (pg_cron) sends "Plan tomorrow" and "Review tonight" at the user's chosen times. Works on Android Chrome for the installed PWA. Keep the private VAPID key only in Supabase secrets.

## Android APK
PWABuilder (pwabuilder.com) can package the hosted PWA as an Android app in the cloud. It needs the PWA live on HTTPS with a valid manifest and service worker. This gives an icon/APK but not app blocking.

## Environments
.env.local for dev (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY). One Supabase project is enough to start. Migrations in supabase/migrations so the schema is reproducible.

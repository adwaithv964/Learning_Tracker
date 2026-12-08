# Build prompts for Antigravity
Run in order. Use Planning mode. After each: test on a 360px screen, commit. Paste one prompt at a time.

## Prompt 0: Setup the agent context
"Read GEMINI.md and every file in docs/. Summarise the product, the stack and the 7 milestones in 10 lines. List any ambiguity or risk you see. Do not write code yet."

## Prompt 1: Scaffold (M1)
"Use the new-feature skill. Create a Vite + React + TypeScript app with pnpm, Tailwind, React Router, TanStack Query, ESLint, Prettier, Vitest. Add folders from docs/architecture.md, a .env.example, a mobile-first layout with bottom navigation (Today, Plan, Resources, Review, Stats), a light theme with a dark toggle stored in localStorage, and empty placeholder pages. Acceptance: pnpm dev runs, lint/typecheck/test pass, layout fine at 360px."

## Prompt 2: Database and auth (M1)
"Create supabase/migrations/001_init.sql from docs/schema.md exactly. Add Supabase client in src/lib/supabase.ts using env vars. Build login/sign-up (email + password), session handling, protected routes, sign out, and auto-create user_settings on first login. Acceptance: two test users cannot read each other's rows (write a short manual test script in docs/rls-test.md)."

## Prompt 3: Typed data layer
"Create src/lib/db/ with typed functions and zod schemas for every table (CRUD only), using TanStack Query hooks. Create src/lib/date.ts with one helper set for 'today in the user's timezone' and date arithmetic. Add unit tests for date helpers around midnight and month end."

## Prompt 4: Resources checklist (M2)
"Build the Resources screen from docs/features.md: phases, status chips, add/edit/reorder, steps checklist, progress bar, friendly message when the DB rejects a 3rd active resource. On first run offer to import docs/seed-resources.json. Acceptance: seed loads once only, status changes persist, active limit enforced."

## Prompt 5: Daily plan, nightly review, carry-over (M3)
"Implement Plan and Nightly review. Put carry-over in src/lib/logic/carryover.ts as a pure idempotent function: todo tasks of day D create copies on D+1 with moved_from set and mark originals 'moved'; running it twice must not duplicate. Add thorough unit tests. Build the UI per docs/features.md, including the 'Pull pending' button and the review checklist. Acceptance: tests pass, manual flow works end to end."

## Prompt 6: Today screen and Pomodoro
"Build the Today screen: priorities, tasks with checkboxes, streak, due-cards banner, evening review banner. Add a Pomodoro timer (25/5) that records a study_session when a block completes and allows manual minutes. Keep timer correct when the tab is in background (use timestamps, not setInterval counting)."

## Prompt 7: Diary and spaced repetition (M4)
"Use the spaced-repetition skill. Implement src/lib/logic/spaced.ts with tests, a 'Make cards' editor from diary text, and the Review queue screen (reveal, got it / again, daily cap from settings, writing each review to review_logs). Acceptance: stage transitions tested for every case, due dates correct across month end."

## Prompt 8: Stats and graphs (M5)
"Build Stats with Recharts: minutes per day (30 days), tasks done % per week, current and best streak (src/lib/logic/streak.ts with tests; rule in one constant: >= 25 total mins OR >= 1 task done), minutes per resource, cards reviewed per week (from review_logs), derived 0-10 daily habit score graph, and a monthly habit grid with tick toggles (seeding 8 default habits on first run). Read from v_daily_stats where possible and fill empty days in charts. Handle empty data gracefully. Acceptance: readable at 360px in light and dark."

## Prompt 9: PWA and install (M6)
"Add vite-plugin-pwa: manifest, 192/512 and maskable icons (simple generated SVG-based icon), service worker precache of the app shell, offline fallback page, update prompt. Show an 'offline' banner. Acceptance: Lighthouse PWA checks pass; installable on Android Chrome."

## Prompt 10: Export, print views, settings (M7)
"Add Settings: theme, timezone, max active, manage habits (add/rename/reorder/archive), export all data as JSON and CSV, delete my data (wipes app table rows and signs out). Add print-friendly CSS views for the Daily page and the Monthly habit grid (A4 landscape) built in code from Daily and Habit fields to match the reference PDFs in docs/templates/."

## Prompt 11: QA and security
"Use the qa-review skill. Output the issue table, then fix all high and medium items. Install Playwright with Chromium only (`pnpm exec playwright install chromium`) and add smoke tests: login, add resource, plan tomorrow, review and carry over, make a card, view stats."

## Prompt 12: Deploy
"Prepare deployment to Cloudflare Pages (or Netlify): build command, env vars, SPA redirect rule, and a docs/deploy.md with exact click steps. Do not put any secret in the repo. After deploy, I will test install on my phone."

## Phase 2 prompts (later)
- Offline outbox with Dexie + sync on reconnect, conflict rule: last write wins by updated_at.
- Web push reminders: VAPID keys in Supabase secrets, Edge Function + pg_cron, settings for reminder times.
- Weekly report page and badges.

## Tips for smooth, bug-free work
- If the agent proposes a big rewrite, ask for the smallest change that works.
- Ask it to write the failing test first for logic (carry-over, spaced, streak).
- Review each plan before approving. Commit after every working step. If something breaks, git restore and retry with a clearer prompt.
- Keep GEMINI.md short; put details in docs/ and rules.

## Prompt 1B: Design system and UI kit (run right after Prompt 1)
"Read docs/design.md and .agents/rules/design.md. Implement the design tokens in the Tailwind config (light default + dark via a class), self-host Inter, and build every component listed under 'Components to build first' in src/components/ui. Create a hidden /dev/ui page that shows all components in light and dark. Rebuild the app shell: AppBar, BottomNav on mobile, Sidebar on desktop. Acceptance: it looks like a clean native-style app at 360, 768 and 1280 px; no gradients, no emoji icons; contrast passes."

## Prompt 13: UI polish pass (run before QA)
"Screenshot every screen at 360, 768 and 1280 px in light and dark. List every inconsistency (spacing, font sizes, colours not from tokens, misaligned items, missing empty/loading/error states, awkward touch targets). Fix them all using only the UI kit. Also check the checkbox animation, bottom sheet behaviour and keyboard focus rings. Show me a before/after summary."

## Prompt 14: Scheduled push reminders
"Use the new-feature skill. Task: evening Web Push reminders ("Review today" and "Plan tomorrow"). Follow GEMINI.md, .agents/rules/*, docs/design.md and docs/release.md.

- Use the existing push_subscriptions table and user_settings fields review_reminder (default 21:00) and plan_reminder (default 21:30) in the user's timezone. Additive migrations only (reminder_log table with RLS).
- Client: Settings > Notifications card from the UI kit: enable/disable toggle, two reminder times, 'Send test notification' button, clear states for default / granted / denied / unsupported (plus iPhone Home Screen note). Subscribe with Push API (VITE_VAPID_PUBLIC_KEY) and save via typed data layer.
- Service worker: handle push and notificationclick (/review for review, /plan for plan, focus existing window if open) while keeping the PWA update flow intact.
- Server: Supabase Edge Function send-reminders scheduled every 5 minutes (pg_cron + pg_net), skipping users who already reviewed today or planned tomorrow, pruning 404/410 subscriptions, and deduplicating via reminder_log.
- Docs: docs/push-setup.md, update About & guide, and add unit tests for timezone/midnight reminder logic."

## Prompt 15: Offline edit and sync queue
*(Awaiting full prompt text. Must follow `docs/release.md`: backward-compatible database migrations only—add columns/tables, never rename or drop in the same release—and keep the PWA update flow working.)*

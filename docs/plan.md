# Plan

## Problem
Many learning resources are saved (Notion, shortcuts, Instagram) but never opened. Needs a fast, personal system that makes the next step obvious every day.

## Goal (v1)
Open the app -> see TODAY: the 3 priorities and study blocks planned last night. Tick them off. At night review, move pending to tomorrow, plan tomorrow in 5 minutes. See progress in graphs.

## Principles
- Fewer things at once: max 2 ACTIVE resources (Kanban WIP limit).
- Smallest start: one 25-minute block counts as a good day.
- Recall over re-reading: every diary entry can create review cards.
- Own the data: personal app, own database, export to JSON/CSV any time.

## Scope v1 (must have)
1. Auth (login) and sync across devices.
2. Resource checklist with phases, status todo/active/paused/done, optional steps, progress.
3. Daily plan (night before) + nightly review + carry-over of pending tasks.
4. Learning diary (learned, own words, doubts, energy, focus) linked to the day.
5. Spaced-review cards (1,3,7,21,60 days), `review_logs` history, and today's review queue.
6. Habit grid (monthly, 8 seeded default habits) and graphs: minutes/day, tasks done %, streak (>= 25 study mins OR >= 1 task done), minutes per resource, derived 0–10 habit score, cards reviewed/week.
7. PWA: installable, fast, works offline for viewing, light/dark theme.
8. Export (JSON, CSV), print views of the daily page and monthly grid (matching reference PDFs in `docs/templates/`), and "delete my data" (wipes app table rows and signs out).

## Phase 2
- Offline writes queue (Dexie) with background sync.
- Reminders via web push: "plan tomorrow" and "review tonight".
- Weekly report page, badges/streak freeze, simple Pomodoro timer with sound.
- Full auth user deletion (`auth.admin.deleteUser`) via an Edge Function.

## Phase 3 (native Android, only if really needed)
Blocking or limiting Instagram/YouTube needs OS-level permissions that a PWA cannot get (usage-access and accessibility/overlay). Options, in order:
1. Use what Android already has now: Digital Wellbeing app timers and Focus mode (system level, nothing to install).
2. Wrap the PWA as an APK with PWABuilder (cloud packaging, no Android Studio) for a normal app icon. This does NOT add blocking.
3. Build a small native Kotlin module for usage tracking and blocking. Build the APK in the cloud with GitHub Actions to avoid the Android SDK on the laptop.

## Milestones and definition of done
M1 auth + schema + deploy (live URL). M2 checklist. M3 daily plan/review/carry-over. M4 diary + cards. M5 dashboard graphs. M6 PWA + install on phone. M7 QA, export, print view.
Done = works on phone and laptop with the same login, 2 users cannot see each other's data (tested), tests pass, no console errors.

## Risks
- Scope creep: freeze scope at the v1 list. New ideas go to a backlog file.
- Free-tier Supabase pauses projects with too little activity over 7 days; a few requests per day normally keep it active. Confirm current limits on their pricing page.
- Disk space: use pnpm, avoid Android tooling.

## Future (keep the code ready for it)
Keep all data access in src/lib/db and all business logic in src/lib/logic with no React imports, so the same core can later power: a browser extension (quick add + today view), a Capacitor/PWABuilder Android app, or a paid public version (multi-user SaaS, billing, teams). Do not build these now.

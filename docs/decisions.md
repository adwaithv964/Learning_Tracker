# Architectural & Product Decisions

Recorded during Prompt 0 alignment before starting implementation.

## 1. Daily Habit Score & Default Habits
- **Derived score**: The daily habit score (`0–10`) for the Score graph is computed in app logic as `round(done_habits / active_habits * 10)`. No manual score column is stored in the database.
- **Default habits**: Seed 8 default habits on first run (editable/archivable in Settings):
  1. `Python 25 min`
  2. `Lab or hands-on`
  3. `Course or reading`
  4. `Notes in own words`
  5. `Spaced review done`
  6. `Exercise 20 min`
  7. `Slept 7h+`
  8. `Social media under limit`

## 2. Streak Qualification Rule
- A day counts toward the study streak if `total_study_minutes >= 25` **OR** `tasks_done >= 1`.
- Define the threshold (`MIN_STREAK_MINUTES = 25`, `MIN_STREAK_TASKS = 1`) as named constants in `src/lib/logic/streak.ts` so it can be tuned in one place later.

## 3. Spaced-Repetition History (`review_logs`)
- Added `review_logs` (`id`, `card_id`, `user_id`, `reviewed_on`, `result`, `stage_before`, `stage_after`, `created_at`) with RLS enabled.
- "Cards reviewed per week" in Stats queries `review_logs` rather than relying on `review_cards.last_reviewed` (which is overwritten on subsequent reviews).

## 4. Print Templates
- Print views for the Daily page and Monthly habit grid (A4 landscape) are built in code using print CSS from the Daily and Habit fields.
- Reference PDFs will be placed in `docs/templates/` by the user so the layout can match them during Prompt 10.

## 5. Account Data Deletion Scope
- **v1 ("Delete my data")**: Deletes all rows belonging to `auth.uid()` across all application tables and signs the user out.
- **Phase 2**: Deleting the underlying `auth.users` account via a privileged Supabase Edge Function (`auth.admin.deleteUser`).

## 6. Schema, Security & Engineering Safeguards
- **`updated_at` everywhere mutable**: Added `updated_at` and a `set_updated_at()` `BEFORE UPDATE` trigger to all mutable tables now (`user_settings`, `resource_steps`, `daily_plans`, `tasks`, `study_sessions`, `review_cards`, `habits`, `habit_logs`, `push_subscriptions`; `resources` already updates `updated_at` in `enforce_max_active()`), preparing for Phase 2 offline last-write-wins sync.
- **Parent ownership in child RLS**: Child/linking tables (`resource_steps`, `tasks`, `study_sessions`, `review_cards`, `review_logs`, `habit_logs`) enforce in their `WITH CHECK` policies that any referenced parent (`resource_id`, `task_id`, `moved_from`, `card_id`, `habit_id`) belongs to `auth.uid()`.
- **`v_daily_stats` grouping & zero-day filling**: `v_daily_stats` groups by `(user_id, day)` in addition to using `security_invoker = true`. Charts fill missing zero-activity days in app code.
- **Dark-mode contrast**: Filled accent buttons and badges (`#2DD4BF` background in dark mode) use dark foreground text (`#121212` / `#1A1A1A`) to maintain `>= 4.5:1` contrast.
- **Playwright disk budget**: Install Chromium only (`pnpm exec playwright install chromium`) and only when reaching Prompt 11.
- **Supabase dev auth**: Note in `docs/deploy.md` that Supabase email confirmation can be switched off during development to avoid free-tier SMTP rate limits when testing two accounts.

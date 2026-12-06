# Features and screens (mobile first, light theme default)

Bottom navigation: Today | Plan | Resources | Review | Stats. Settings in the top-right menu.

## Today
- Date, streak, 3 priorities, today's task list with checkboxes (tick = done_at set), Pomodoro start button (25/5, logs a study session).
- Card: "Review due: N cards" -> opens Review.
- Evening banner (after 20:00): "Review your day" -> Nightly review.

## Plan (night before)
- Pick date (default tomorrow). Add up to 3 priorities, add tasks (title, optional resource, start time, minutes).
- "Pull pending from today" button shows all todo tasks of the previous day to move over with one tap.
- Warns if tasks reference resources that are not ACTIVE.

## Nightly review
- Auto-lists today's tasks. Mark done / not done. Not done -> "Carry to tomorrow" (all or each), or "Skip".
- Diary fields: what I learned, in my own words, doubts, energy 1-5, focus 1-5.
- "Make review cards" from the diary text (front/back editor). Cards due tomorrow.
- Finish -> sets reviewed_at, opens Plan for tomorrow.

## Resources (checklist)
- Grouped by phase 1-4 (phase 4 = backlog cleanup). Status chips: todo, active, paused, done. Max 2 active (friendly error from DB).
- Resource detail: link, notes, steps checklist, total minutes studied, progress bar.
- Add/edit/reorder. First run loads docs/seed-resources.json.

## Review (spaced repetition)
- Queue of due cards (cap from settings). Show front -> reveal back -> "Got it" / "Again". Stage rules in .agents/skills/spaced-repetition.
- Each review updates the card and appends a row to `review_logs`.
- Add a card manually.

## Stats
- Minutes per day (bar chart, 30 days), tasks done % per week, current and best streak (day counts if >= 25 total study minutes OR >= 1 completed task; kept in one constant), minutes per resource (top 8), monthly habit grid (tick grid like the printed sheet), daily habit score graph (0–10, derived as `round(done habits / active habits * 10)`), cards reviewed per week (from `review_logs`).
- Charts fill empty zero-activity days across the selected window.
- First run seeds 8 default habits (editable in Settings): Python 25 min, Lab or hands-on, Course or reading, Notes in own words, Spaced review done, Exercise 20 min, Slept 7h+, Social media under limit.

## Settings
- Theme (light default / dark / system), timezone, max active resources, habits management (add, rename, reorder, archive), reminder times (phase 2), export JSON/CSV, print views (daily page, monthly grid built in code from Daily and Habit fields to match reference PDFs in `docs/templates/`), sign out, delete account data (deletes all user rows in app tables and signs out; deleting the auth user is Phase 2).

## Empty and error states
Every screen has a friendly empty state with a single next action, plus offline banner and retry.

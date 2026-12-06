# LearnFlow: personal learning tracker (PWA)

Daily plan (night before) -> study -> nightly review -> pending items carried forward.
Checklist of all resources, learning diary, spaced-review cards, habit grid and progress graphs.
Synced between phone and laptop. Installable on the phone from the browser (PWA). Light theme by default.

## How to use this folder
1. Create an empty project folder, e.g. `learnflow/`. Copy everything from this bundle into it.
2. Open that folder in Antigravity (File > Open Folder, the project root itself).
3. Follow `docs/START-HERE.md` (exact first steps). Read `docs/plan.md` first, then `docs/architecture.md`.
4. Open `docs/prompts.md`. Run the prompts ONE BY ONE, in order. Do not skip ahead.
5. After each prompt: run the app, test it yourself, then `git commit`. Only then run the next prompt.

## Files
- `GEMINI.md`: project identity the agent reads every time (keep it short).
- `.agents/`: rules (always on) and skills (`next`, `new-feature`, `qa-review`, `spaced-repetition`) for the agent. Antigravity now uses the `.agents/` folder name and skills instead of workflows.
- `docs/plan.md`: goals, scope, phases, definition of done.
- `docs/architecture.md`: stack, data flow, hosting, offline/PWA, notifications, Android options.
- `docs/schema.md`: full Postgres/Supabase schema with security rules (copy the SQL into the Supabase SQL editor).
- `docs/features.md`: screens and behaviour.
- `docs/learning-methods.md`: the study methods the app is built around.
- `docs/seed-resources.json`: your resources list, loaded as first-run data.
- `docs/prompts.md`: the build prompts. `docs/progress.md`: the order to run them; use the `next` skill (type `/next` or ask in plain words).
- `docs/design.md`: UI design brief (clean native-app look).

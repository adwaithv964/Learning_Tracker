---
name: next
description: Use when the user types /next or asks to continue the build, do the next step, or work on the next prompt. Finds the first unchecked item in docs/progress.md and carries it out one step at a time.
---
# next
1. Read docs/progress.md and find the FIRST unchecked item.
2. Open that prompt in docs/prompts.md (and docs/design.md for UI work). Restate the task in 3 lines.
3. Follow /new-feature: plan, wait for my approval, implement the smallest working slice, run lint + typecheck + tests, start the dev server.
4. Tell me exactly what to test by hand (360px phone width and desktop).
5. When I say it works, tick the item in docs/progress.md and suggest a git commit message. Never start the next prompt on your own.

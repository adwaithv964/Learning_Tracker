# Start here (Antigravity)

## One-time setup
1. Extract the zip into a new folder, e.g. `D:\learnflow` (the project root, with GEMINI.md directly inside).
2. Open Antigravity > File > Open Folder > choose that folder.
3. The agent config folder is `.agents` (rules + skills). If you extracted an older version with a `.agent` folder, delete `.agent` first.
4. Install Git if you do not have it, then in the terminal: `git init` and `git add . && git commit -m "docs and agent setup"`.
5. Create a free Supabase account and a new project (you need this at Prompt 2). Keep the database password safe. Do not paste keys in chat.
6. Choose the strongest model available in the model selector and use Planning mode (so it shows a plan before coding).

## Every work session
1. Open docs/progress.md. Find the first unchecked item.
2. In the agent chat type `/next` and pick the `next` skill if it appears in the list. If it does not appear, paste: "Use the next skill: read docs/progress.md and do the first unchecked item, following docs/prompts.md and .agents/skills/next/SKILL.md".
3. Read the plan it shows. Approve only if it matches the docs.
4. Test the result yourself in the browser at phone width and desktop width.
5. If it works: commit (`git add . && git commit -m "..."`) and ask it to tick the item. Then run `/next` again.
6. If it is wrong: do not pile on prompts. Say exactly what is wrong, or `git restore .` and retry with a clearer instruction.

## First message (Prompt 0)
Paste: "Read GEMINI.md and every file in docs/. Summarise the product, the stack and the milestones in 10 lines, and list any ambiguity or risk. Do not write code yet."

## Disk space (your laptop is nearly full)
Use pnpm (shared store). Delete old node_modules from other projects. Do not install Android Studio, Flutter or Docker. APK later: PWABuilder or GitHub Actions in the cloud.

## All prompts are in this zip
docs/prompts.md has every prompt (0-13). docs/progress.md gives the order. You do not need to write prompts yourself.

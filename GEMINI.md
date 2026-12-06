# LearnFlow
Personal learning tracker for one user (cybersecurity + Python + general tech). PWA, mobile-first, light theme default with dark toggle.
Core loop: plan tomorrow tonight -> study in 25 min blocks -> review tonight -> carry pending items to the next day.
Also: resource checklist (max 2 ACTIVE at a time), learning diary, spaced-review cards (1,3,7,21,60 days), habit grid, graphs.

## Stack
Vite + React + TypeScript, Tailwind, React Router, TanStack Query, Recharts, vite-plugin-pwa, Dexie (offline cache, phase 2),
Supabase (Auth + Postgres + RLS + Edge Functions). Deploy: Cloudflare Pages or Netlify (static). Package manager: pnpm.

## Read before coding
docs/plan.md, docs/architecture.md, docs/schema.md, docs/features.md. The schema is the source of truth for data.

## Design
Follow docs/design.md: calm, native-feeling app UI. Not a generic AI look. Use only the UI kit in src/components/ui.

## Always
- Work on ONE prompt/feature at a time. Plan first, show the plan, then implement.
- Small commits. Never commit secrets. Keys only via .env (see .env.example).
- Every table access goes through the typed data layer in src/lib/db/. No raw queries inside components.
- Run `pnpm lint && pnpm typecheck && pnpm test` before saying a task is done.
- Mobile first (360px wide). Touch targets >= 44px. Light theme default.
- Do not install heavy tools (Android Studio, Flutter, Docker) without asking: the laptop disk is almost full.

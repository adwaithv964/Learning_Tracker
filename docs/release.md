# LearnFlow Release Checklist

LearnFlow deploys to Cloudflare Pages as project **`learnflow`** (`https://learnflow-v9f.pages.dev`) with **`master`** as the production branch.

- Always keep `.env.local` out of Git and never store secret or service-role keys in client code or Cloudflare Pages variables.
- Before running a local build/deploy, make sure `.env.local` has the **production** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and (if enabled) `VITE_TURNSTILE_SITE_KEY`, because Vite inlines `VITE_*` values at build time.

---

## 0. Current Release Steps (Quick Capture, Flexible Pomodoro & Today Layout)

Apply the database migration **before** deploying the updated frontend bundle:

1. Open Supabase Dashboard -> **SQL Editor** (or run `supabase db push` if CLI-linked) and execute `supabase/migrations/003_quick_capture.sql` and `supabase/migrations/004_fix_tasks_rls_recursion.sql`.
2. Confirm `tasks.source`, `user_settings.pomodoro_minutes`, `user_settings.today_layout`, and `v_daily_stats.quick_done` exist in Supabase.
3. Run local verification (`pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`) and preview checks (`pnpm preview`).
4. Deploy to production (`pnpm run deploy`) so `https://learnflow-v9f.pages.dev` updates on the same URL.
5. Verify the PWA update toast ("A new version is available" with **Reload**) appears on an already-open tab or installed phone PWA.

---

## 1. Test Locally

1. Start the local dev server:
   ```powershell
   pnpm dev
   ```
2. Verify changed screens in both **light** and **dark** theme at `360px`, `768px`, and `1280px` widths.
3. Run the full static checks and unit tests:
   ```powershell
   pnpm lint
   pnpm typecheck
   pnpm test
   ```
4. Optionally run the Playwright end-to-end smoke test:
   ```powershell
   pnpm test:e2e
   ```

---

## 2. Commit Changes

```powershell
git status
git add -A
git commit -m "Describe the change"
```

---

## 3. Deploy to Production (`master`)

### Option A: Wrangler Direct Upload (current setup)
Run the `deploy` script (note: use `pnpm run deploy`, because `pnpm deploy` is a built-in pnpm workspace subcommand):

```powershell
pnpm run deploy
```

This runs:
```text
pnpm build && pnpm dlx wrangler pages deploy dist --project-name learnflow --branch master
```

Using `--branch master` ensures the deployment targets the **Production** environment and updates `https://learnflow-v9f.pages.dev` (in addition to the unique `<deployment-id>.learnflow-v9f.pages.dev` URL).

### Option B: Git-Connected Pages (if connected later)
```powershell
git push origin master
```
Wait for the Cloudflare Pages build for branch `master` to finish in **Workers & Pages -> learnflow -> Deployments** and confirm the status is **Success** in **Production**.

---

## 4. Verify the Production URL

1. Open `https://learnflow-v9f.pages.dev/about` in an incognito/private browser window (or hard-refresh).
2. Scroll to the footer and verify the **version**, **build date**, and **commit hash** match the commit you just released.
3. Confirm auth, Today, Plan, Resources, Review, and Stats load without console errors.

---

## 5. Verify the Installed Phone App Updates

1. Open the already-installed LearnFlow PWA on your phone (or bring it back from the background).
2. Within a few seconds (or on switching tabs / returning to the app), the banner **"A new version is available"** with **Later** and **Reload** buttons should appear.
3. Tap **Reload**. The new service worker activates, old caches are cleaned up, and the app reloads onto the new version.
4. Open **About & guide** and confirm the footer build date and commit hash match the new release.

---

## 6. Database Migration Rule (Backward Compatibility)

Installed PWAs and open browser tabs may stay on the **previous** frontend bundle for minutes or hours until the user taps **Reload**. Therefore, every Supabase SQL migration (`supabase/migrations/*.sql`) must stay backward-compatible with both the old and new client bundles:

1. **Expand first**: add new tables or **nullable / defaulted** columns in a migration and apply it *before* deploying client code that reads or writes them.
2. **Never rename or drop in the same release**: do **not** drop, rename, or tighten `NOT NULL` (without a default) on an existing column or table in the same release as frontend code changes—old cached clients will fail with Postgres/PostgREST errors.
3. **Contract in a later release**: only drop or rename deprecated columns after the new client has been live in production long enough that old clients have rotated out.

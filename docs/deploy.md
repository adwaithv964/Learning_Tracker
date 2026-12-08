# Cloudflare Pages Deployment Guide

This guide covers deploying **LearnFlow** exclusively on **Cloudflare Pages** backed by the existing **Supabase** project (Auth, PostgreSQL, Row Level Security) and protected by **Cloudflare Turnstile** and Cloudflare edge security controls.

---

## 1. Prerequisites

- Existing **Supabase** project with `supabase/migrations/001_init.sql` already applied (do **not** rerun the initial migration unnecessarily).
- **Cloudflare** account (Free or Pro plan) with access to **Workers & Pages** and **Turnstile**.
- GitHub or GitLab repository hosting this repo.
- Verified local build passes cleanly before pushing:
  ```powershell
  pnpm lint
  pnpm typecheck
  pnpm test
  pnpm build
  ```
- Security baseline:
  - `.env` and `.env.local` are gitignored and **never** committed.
  - Database passwords, `service_role` keys, and the Turnstile Secret Key are **never** stored in the repo or client `VITE_*` variables.
  - Only `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_TURNSTILE_SITE_KEY` are exposed to the Vite frontend.

---

## 2. Git Repository Connection

1. Confirm your local repository's default branch is **`master`** (`git branch -a`).
2. Push your local `master` branch to your private or public GitHub/GitLab remote:
   ```powershell
   git remote add origin <YOUR_GIT_REMOTE_URL>
   git push -u origin master
   ```
3. In the Cloudflare Dashboard, open **Workers & Pages -> Overview -> Create -> Pages -> Import an existing Git repository**.
4. Authorize Cloudflare's GitHub/GitLab app and select your LearnFlow repository.

---

## 3. Cloudflare Pages Project Creation

1. After selecting the repository, click **Begin setup**.
2. Set **Project name** (for example, `learnflow` — this gives the default `https://learnflow.pages.dev` origin).

---

## 4. Production Branch Selection

- Under **Production branch**, set **`master`** (matching this repository's actual default branch).

---

## 5. Vite Build Settings

Configure **Build settings** in the Cloudflare Pages setup wizard (or later under **Settings -> Build & deployments**):

- **Framework preset**: `Vite`
- **Build command**: `pnpm build`
- **Build output directory**: `dist`
- **Root directory**: `/` (leave empty / repository root)

Cloudflare Pages installs dependencies from the committed `pnpm-lock.yaml` without regenerating the lockfile.

---

## 6. Node.js and pnpm Version Configuration

This repository pins the verified local versions:

- `.node-version`: `22.23.4`
- `package.json`: `"packageManager": "pnpm@10.19.0"`

To ensure Cloudflare Pages' build image selects the exact runtime versions instead of mutable defaults, add both build environment variables in Cloudflare Pages (**Settings -> Environment variables** for both **Production** and **Preview**):

| Variable | Value | Scope |
| --- | --- | --- |
| `NODE_VERSION` | `22.23.4` | Production & Preview |
| `PNPM_VERSION` | `10.19.0` | Production & Preview |

---

## 7. Production and Preview Environment Variables

In **Cloudflare Pages -> \<your-project\> -> Settings -> Environment variables**, add the public Vite variables for **Production** (and **Preview** if testing branches):

| Variable | Value | Secret? |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | `https://<project-ref>.supabase.co` (from Supabase **Project Settings -> Data API**) | No (public) |
| `VITE_SUPABASE_ANON_KEY` | Supabase `anon` public key (from **Project Settings -> API Keys**) | No (public) |
| `VITE_TURNSTILE_SITE_KEY` | Turnstile **Site Key** from Section 9 | No (public) |
| `NODE_VERSION` | `22.23.4` | Build config |
| `PNPM_VERSION` | `10.19.0` | Build config |

Never add `SUPABASE_SERVICE_ROLE_KEY`, database passwords, or `TURNSTILE_SECRET_KEY` to Cloudflare Pages environment variables or `.env.example`. Click **Save and Deploy** after updating variables because Vite inlines `VITE_*` values at build time.

---

## 8. Supabase URL and Redirect URL Configuration

1. Open the **Supabase Dashboard -> \<your-project\> -> Authentication -> URL Configuration**.
2. Set **Site URL** to your live HTTPS origin (use your custom domain if configured, otherwise your `pages.dev` domain):
   - Example: `https://learnflow.pages.dev` (or `https://learn.yourdomain.com`)
3. Under **Redirect URLs**, add only the required origins:
   - Production origin: `https://learnflow.pages.dev/**` (and `https://learn.yourdomain.com/**` if using a custom domain)
   - Local development: `http://localhost:5173/**`
   - Preview builds (only if testing auth on preview URLs): specific trusted preview URL such as `https://<branch-slug>.learnflow.pages.dev/**` (avoid overly broad third-party wildcards).
4. Open **Authentication -> Providers -> Email**:
   - Re-enable **Confirm email** for production (or configure custom SMTP under **Project Settings -> Auth -> SMTP Settings** to avoid free-tier hourly email limits).
5. Confirm **Row Level Security** remains enabled (`user_id = auth.uid()`) on every user table and keep the test procedure in [rls-test.md](file:///c:/Projects/LEARNING%20TRACKER/docs/rls-test.md) valid without exposing user credentials.

---

## 9. Cloudflare Turnstile Setup

LearnFlow uses `@marsidev/react-turnstile` on **Sign in**, **Create account**, and **Forgot password** and forwards `captchaToken` to Supabase Auth, which validates the token server-side.

1. In the **Cloudflare Dashboard** (account level), go to **Turnstile -> Add widget**.
2. Set **Widget name** (e.g., `LearnFlow Auth`).
3. Under **Hostname Management**, add:
   - Your production hostname (e.g., `learnflow.pages.dev` and custom domain `learn.yourdomain.com`)
   - `localhost` (for local Vite dev verification)
   - Specific preview hostname(s) if testing auth on Cloudflare Pages previews
4. Choose **Widget Mode**: `Managed` (recommended).
5. Click **Create**, then copy:
   - **Site Key** -> paste into Cloudflare Pages `VITE_TURNSTILE_SITE_KEY` (and `.env.local` locally).
   - **Secret Key** -> do **not** put this in Cloudflare Pages or Git.
6. Open **Supabase Dashboard -> Authentication -> Bot and Abuse Protection -> CAPTCHA**:
   - Toggle **Enable CAPTCHA protection** ON.
   - Select **Cloudflare Turnstile**.
   - Paste the Turnstile **Secret Key** and click **Save**.
7. Trigger a fresh Cloudflare Pages deployment so `VITE_TURNSTILE_SITE_KEY` is bundled into `dist/`.

---

## 10. Custom Domain and HTTPS Setup

1. In Cloudflare Pages, open **\<your-project\> -> Custom domains -> Set up a custom domain**.
2. Enter your domain/subdomain (e.g., `learn.yourdomain.com`).
3. If the domain zone is on Cloudflare DNS, confirm the suggested **CNAME** record (`learn` -> `learnflow.pages.dev`, **Proxied** orange cloud ON). For an external DNS provider, add the exact CNAME Cloudflare displays.
4. Wait for status **Active** (automatic TLS certificate provisioning).
5. In the zone's **SSL/TLS -> Overview**, set encryption mode to **Full (strict)**.
6. Under **SSL/TLS -> Edge Certificates**, enable:
   - **Always Use HTTPS**: ON
   - **Automatic HTTPS Rewrites**: ON
   - **Minimum TLS Version**: TLS 1.2
   - **HTTP Strict Transport Security (HSTS)**: enable **only after** confirming both the apex/subdomain resolve cleanly over HTTPS with valid TLS.
7. Update Supabase **Site URL** and **Redirect URLs** (Section 8) to use your verified custom HTTPS domain, and add the domain to your Turnstile widget hostnames (Section 9).

---

## 11. Security Headers, Cache Configuration, and Edge Security Controls

### Static Files in `public/`

Vite copies these files verbatim into `dist/`:

- [public/_redirects](file:///c:/Projects/LEARNING%20TRACKER/public/_redirects): `/* /index.html 200` routes all SPA paths (`/today`, `/plan`, `/nightly-review`, `/resources`, `/review`, `/stats`, `/settings`, `/print/daily`, `/print/monthly`, `/login`) to `index.html` while still serving real static assets.
- [public/_headers](file:///c:/Projects/LEARNING%20TRACKER/public/_headers):
  - Security headers on `/*`:
    - `X-Content-Type-Options: nosniff`
    - `X-Frame-Options: DENY`
    - `Referrer-Policy: strict-origin-when-cross-origin`
    - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
    - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
    - `Content-Security-Policy`: allows `'self'` scripts plus `https://challenges.cloudflare.com` (no `'unsafe-inline'` or `'unsafe-eval'` in `script-src`), `'self' 'unsafe-inline'` styles (required for Recharts/React dynamic `style={{}}` attributes and offline fallback stylesheet), self-hosted Inter fonts (`font-src 'self'`), `img-src 'self' data: blob:`, `connect-src` for Supabase HTTPS/WSS & Turnstile, `frame-src https://challenges.cloudflare.com`, `worker-src 'self'`, and `frame-ancestors 'none'`. *(Optional hardening: replace `https://*.supabase.co wss://*.supabase.co` in `public/_headers` with your exact `https://<project-ref>.supabase.co wss://<project-ref>.supabase.co` host.)*
  - Cache rules:
    - `/index.html`, `/sw.js`, `/manifest.webmanifest`, `/offline.html`: `Cache-Control: public, max-age=0, must-revalidate` (ensures PWA updates propagate immediately).
    - `/assets/*`: `Cache-Control: public, max-age=31536000, immutable` (content-hashed JS, CSS, and font files).

### Cloudflare Edge Security Dashboard Controls (Custom Domain Zone)

1. **DDoS Protection**: Always active at the Cloudflare network edge for proxied domains (and `*.pages.dev`).
2. **Security -> Settings -> Browser Integrity Check**: Keep enabled; test legitimate PWA/mobile browser traffic after enabling.
3. **Security -> Bots**: Enable **Bot Fight Mode** (Free) or **Super Bot Fight Mode** (Pro) without blocking standard Chrome/Android service-worker requests (`sw.js`, `manifest.webmanifest`).
4. **Security -> Security rules (WAF) & Rate Limiting**:
   - Add conservative WAF/rate-limiting rules for the frontend zone only if needed, and verify normal `/login`, `/today`, and PWA asset fetches return `200`.
   - Do **not** deploy overly aggressive challenge rules on `/sw.js`, `/manifest.webmanifest`, or `/assets/*` that could break service worker updates.
5. **Security -> Events (Analytics)**: Monitor blocked/challenged requests after changes to ensure legitimate traffic is unaffected.

> **Important Security Boundary**: Cloudflare's WAF, DDoS rules, and Rate Limiting only inspect requests hitting your Cloudflare Pages domain. Browser API calls from `supabase-js` go **directly** to `https://<project-ref>.supabase.co` and bypass Cloudflare's frontend WAF. Therefore, **Supabase RLS (`auth.uid()`), Supabase Auth rate limits, and server-side Turnstile CAPTCHA validation in Supabase Auth must always remain enabled independently.**

---

## 12. Automatic Deployments from Git

- Pushing commits to **`master`** automatically triggers a **Production** deployment on Cloudflare Pages.
- Pushing to any other branch or opening a pull request triggers a **Preview** deployment on a `*.pages.dev` preview URL.
- Inspect every build log in **Workers & Pages -> \<your-project\> -> Deployments**.

---

## 13. Deployment Rollback Procedure

1. Go to **Workers & Pages -> \<your-project\> -> Deployments**.
2. Locate the last known healthy **Production** deployment.
3. Click the three-dots menu (**`...`**) on that deployment -> **Rollback to this deployment** -> confirm.
4. Note: Rollbacks restore previous static frontend/PWA assets instantly, while database migrations remain governed by Supabase (`supabase/migrations/`).

---

## 14. PWA Installation on Android and Desktop

### Android Chrome (360px viewport)

1. Open the production HTTPS URL (`https://<your-domain>/`) in **Google Chrome** on Android and sign in.
2. Tap the three-dots Chrome menu -> **Install app** (or **Add to Home screen** -> **Install**).
3. Launch **LearnFlow** from the home screen icon and confirm it opens in standalone mode (`display: standalone`, theme color `#0F766E`, no browser URL bar) and loads cleanly at `360px` width.

### Desktop Chrome / Edge

1. Open the production HTTPS URL in Chrome or Edge.
2. Click the **Install LearnFlow** icon on the right side of the address bar (or browser menu -> **Cast, save, and share -> Install LearnFlow**).
3. Verify it opens in a standalone app window and layout scales cleanly across `768px` and `1280px`.

---

## 15. Offline Functionality Verification

1. After loading and signing in once online, verify in Chrome DevTools (**Application -> Service Workers**) that `sw.js` is activated and controlling the page.
2. In **Application -> Cache Storage**, verify **only** app shell/static assets are precached and **zero** Supabase API responses (`rest/v1/*`, `auth/v1/*`) or auth tokens are stored in shared SW caches.
3. Switch the device to **Airplane mode** (or DevTools **Network -> Offline**):
   - Reloading `/today` serves the cached app shell and displays the offline status banner (`You are offline. Viewing cached app shell.`).
   - Navigating directly to `/offline.html` renders the offline page cleanly with no console/CSP errors.
4. Reconnect to the internet and deploy a small change; reload to confirm the in-app **A new version of LearnFlow is ready -> Reload** prompt activates the updated service worker.

---

## 16. Troubleshooting Common Deployment Errors

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| Refreshing `/plan` or `/stats` returns `404` | Missing `dist/_redirects` or wrong publish directory | Confirm **Build output directory** is `dist` and `public/_redirects` exists (`/* /index.html 200`). |
| Build fails on dependency install or wrong pnpm/Node version | Cloudflare Pages defaulted to older Node/pnpm | Verify `.node-version` (`22.23.4`), `package.json` `packageManager`, and `NODE_VERSION` / `PNPM_VERSION` env vars in Cloudflare Pages. |
| App displays `"Supabase is not configured yet"` | Missing `VITE_SUPABASE_*` env vars or added after last build | Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Cloudflare Pages env vars for that environment, then **Retry deployment**. |
| Turnstile widget shows error `110200` or invalid domain | Deployed hostname missing from Turnstile widget allowlist | Add the exact `*.pages.dev` and/or custom domain hostname under **Cloudflare Dashboard -> Turnstile -> Settings -> Hostnames**. |
| Sign-in/sign-up returns CAPTCHA verification error | Secret Key mismatch or reuse after failure | Verify the Turnstile **Secret Key** in **Supabase -> Authentication -> Bot and Abuse Protection -> CAPTCHA** matches the `VITE_TURNSTILE_SITE_KEY` widget. |
| Email confirmation / reset password opens `localhost:5173` | Supabase `Site URL` or `Redirect URLs` still points to local dev | Update **Site URL** and **Redirect URLs** in Supabase Auth URL Configuration (Section 8). |
| Browser blocks Supabase or Turnstile requests in console | Strict CSP blocking custom host | Open DevTools Console for CSP violation details and confirm `_headers` is deployed in `dist/_headers` matching your Supabase project domain. |
| Installed PWA stays stuck on old version | Aggressive CDN caching on `/sw.js` or `/index.html` | Confirm `public/_headers` sets `Cache-Control: public, max-age=0, must-revalidate` for `/sw.js` and `/index.html`, then purge Cloudflare cache if needed. |

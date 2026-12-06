# Deployment Notes

> Full step-by-step Cloudflare Pages / Netlify deployment instructions will be completed in Prompt 12.

## Development Auth Note (Supabase)
- During development and two-user RLS testing, you can temporarily disable **Confirm email** in the Supabase Dashboard (`Authentication -> Providers -> Email`) to avoid hitting Supabase's free-tier SMTP hourly email rate limits.
- Re-enable email confirmation (or configure custom SMTP) before sharing or deploying publicly.

## Security Reminders
- Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` belong in client environment variables.
- Never place the Supabase `service_role` key in the repository, client bundle, or chat.

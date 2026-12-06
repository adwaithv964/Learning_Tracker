---
trigger: always_on
---
# Security rules
- Row Level Security on EVERY table, policy: user_id = auth.uid(). Test with two users.
- Only the Supabase anon key in the client. Service-role key NEVER in the client, repo or chat.
- .env is gitignored. Provide .env.example with empty values.
- Sanitise any rendered user text (no dangerouslySetInnerHTML).
- Auth: email + password or magic link. Add rate-limit awareness and clear error messages.
- Before deploy run the qa-review workflow and fix every high/medium finding.

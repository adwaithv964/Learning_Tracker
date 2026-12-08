-- Additive migration for scheduled push reminders (backward-compatible with older client bundles)

create table if not exists reminder_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  reminder_kind text not null check (reminder_kind in ('review', 'plan')),
  reminder_date date not null,
  sent_at timestamptz not null default now(),
  unique (user_id, reminder_kind, reminder_date)
);

create index if not exists reminder_log_user_date_idx on reminder_log (user_id, reminder_date);

alter table reminder_log enable row level security;

drop policy if exists "own rows" on reminder_log;
create policy "own rows" on reminder_log for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

# Database schema (Supabase / Postgres)
Run in the Supabase SQL editor (or as a migration). All tables are private to their owner via RLS.

```sql
create extension if not exists pgcrypto;

create table user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  theme text not null default 'light' check (theme in ('light','dark','system')),
  timezone text not null default 'Asia/Kolkata',
  max_active smallint not null default 2,
  plan_reminder time default '21:30',
  review_reminder time default '21:00',
  daily_card_limit smallint not null default 20,
  pomodoro_minutes smallint not null default 25 check (pomodoro_minutes between 5 and 60),
  today_layout jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  category text not null default 'other',
  provider text,
  url text,
  phase smallint not null default 1 check (phase between 1 and 4),
  status text not null default 'todo' check (status in ('todo','active','paused','done')),
  notes text,
  sort int not null default 0,
  done_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table resource_steps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  resource_id uuid not null references resources(id) on delete cascade,
  title text not null,
  done boolean not null default false,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table daily_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  plan_date date not null,
  priorities text[] not null default '{}',
  energy smallint check (energy between 1 and 5),
  focus smallint check (focus between 1 and 5),
  learned text,
  own_words text,
  doubts text,
  reviewed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, plan_date)
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  plan_date date not null,
  resource_id uuid references resources(id) on delete set null,
  title text not null,
  planned_start time,
  planned_minutes smallint not null default 25,
  status text not null default 'todo' check (status in ('todo','done','moved','skipped')),
  done_at timestamptz,
  moved_from uuid references tasks(id) on delete set null,
  source text not null default 'planned' check (source in ('planned','quick')),
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on tasks (user_id, plan_date);

create table study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  resource_id uuid references resources(id) on delete set null,
  task_id uuid references tasks(id) on delete set null,
  session_date date not null,
  minutes smallint not null check (minutes > 0),
  kind text not null default 'manual' check (kind in ('pomodoro','manual')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on study_sessions (user_id, session_date);

create table review_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  resource_id uuid references resources(id) on delete set null,
  front text not null,
  back text not null,
  stage smallint not null default 0 check (stage between 0 and 5),
  due_date date not null,
  last_reviewed date,
  source_plan_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on review_cards (user_id, due_date);

create table review_logs (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references review_cards(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  reviewed_on date not null,
  result text not null check (result in ('got_it','again')),
  stage_before smallint not null check (stage_before between 0 and 5),
  stage_after smallint not null check (stage_after between 0 and 5),
  created_at timestamptz not null default now()
);
create index on review_logs (user_id, reviewed_on);

create table habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  sort int not null default 0,
  archived boolean not null default false,
  updated_at timestamptz not null default now()
);

create table habit_logs (
  habit_id uuid not null references habits(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  log_date date not null,
  done boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (habit_id, log_date)
);

create table push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  endpoint text not null unique,
  keys jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep updated_at current on every mutable table
create function set_updated_at() returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['user_settings','resource_steps','daily_plans','tasks','study_sessions','review_cards','habits','habit_logs','push_subscriptions']
  loop
    execute format('create trigger %I_set_updated_at before update on %I for each row execute function set_updated_at()', t, t);
  end loop;
end $$;

-- Max 2 active resources (limit comes from user_settings)
create function enforce_max_active() returns trigger language plpgsql set search_path = public as $$
declare lim smallint; cnt int;
begin
  if new.status = 'active' then
    select coalesce((select max_active from user_settings where user_id = new.user_id), 2) into lim;
    select count(*) into cnt from resources where user_id = new.user_id and status = 'active' and id <> new.id;
    if cnt >= lim then raise exception 'Active limit reached (%). Pause or finish one first.', lim; end if;
  end if;
  new.updated_at = now();
  return new;
end $$;
create trigger resources_active_limit before insert or update on resources
for each row execute function enforce_max_active();

-- Row Level Security on every table
do $$
declare t text;
begin
  foreach t in array array['user_settings','resources','daily_plans','habits','push_subscriptions']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "own rows" on %I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

-- Child tables also verify parent ownership on insert/update
alter table resource_steps enable row level security;
create policy "own rows" on resource_steps for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from resources r where r.id = resource_id and r.user_id = auth.uid())
  );

create or replace function public.owns_task(target_task_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.tasks t
    where t.id = target_task_id
      and t.user_id = auth.uid()
  );
$$;

alter table tasks enable row level security;
create policy "own rows" on tasks for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (resource_id is null or exists (select 1 from resources r where r.id = resource_id and r.user_id = auth.uid()))
    and (moved_from is null or public.owns_task(moved_from))
  );

alter table study_sessions enable row level security;
create policy "own rows" on study_sessions for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (resource_id is null or exists (select 1 from resources r where r.id = resource_id and r.user_id = auth.uid()))
    and (task_id is null or exists (select 1 from tasks t where t.id = task_id and t.user_id = auth.uid()))
  );

alter table review_cards enable row level security;
create policy "own rows" on review_cards for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (resource_id is null or exists (select 1 from resources r where r.id = resource_id and r.user_id = auth.uid()))
  );

alter table review_logs enable row level security;
create policy "own rows" on review_logs for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from review_cards c where c.id = card_id and c.user_id = auth.uid())
  );

alter table habit_logs enable row level security;
create policy "own rows" on habit_logs for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from habits h where h.id = habit_id and h.user_id = auth.uid())
  );

-- Daily stats for graphs (charts fill missing zero-activity days in app code)
create view v_daily_stats with (security_invoker = true) as
select d.user_id,
  d.day,
  coalesce(s.minutes, 0) as minutes,
  coalesce(t.done, 0) as tasks_done,
  coalesce(t.total, 0) as tasks_total,
  coalesce(t.quick_done, 0) as quick_done
from (
  select user_id, plan_date as day from tasks
  union
  select user_id, session_date as day from study_sessions
) d
left join (
  select user_id, session_date, sum(minutes)::int as minutes
  from study_sessions
  group by user_id, session_date
) s on s.user_id = d.user_id and s.session_date = d.day
left join (
  select user_id, plan_date,
    count(*) filter (where status = 'done')::int as done,
    count(*) filter (where status in ('done', 'todo', 'skipped'))::int as total,
    count(*) filter (where status = 'done' and source = 'quick')::int as quick_done
  from tasks
  group by user_id, plan_date
) t on t.user_id = d.user_id and t.plan_date = d.day;
```

## Notes
- Because views run with security_invoker, RLS of the underlying tables applies; `v_daily_stats` also groups by `user_id` and omits zero-activity days (charts fill empty days in app code). Test with two accounts.
- Carry-over and card scheduling are done in app logic (pure functions, tested), not triggers.
- Moved tasks keep status 'moved' so the history stays honest; they are excluded from "total" in stats.
- `review_logs` records each card review event for accurate "cards reviewed per week" stats.
- All mutable tables include `updated_at` (auto-updated via `set_updated_at()`) to support Phase 2 offline sync without schema rework.

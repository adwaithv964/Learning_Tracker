-- Additive, backward-compatible migration for Quick Capture, adjustable Pomodoro, and customizable Today layout

alter table tasks
  add column if not exists source text not null default 'planned'
  check (source in ('planned', 'quick'));

alter table user_settings
  add column if not exists pomodoro_minutes smallint not null default 25
  check (pomodoro_minutes between 5 and 60);

alter table user_settings
  add column if not exists today_layout jsonb;

-- Extend v_daily_stats at the end of the column list so older cached clients remain compatible
create or replace view v_daily_stats with (security_invoker = true) as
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

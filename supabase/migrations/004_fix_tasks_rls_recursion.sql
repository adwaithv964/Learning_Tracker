-- Fix PostgreSQL RLS infinite recursion (42P17) on tasks caused by the self-referential
-- moved_from check inside the tasks "own rows" policy.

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

revoke all on function public.owns_task(uuid) from public;
grant execute on function public.owns_task(uuid) to authenticated;

drop policy if exists "own rows" on tasks;
create policy "own rows" on tasks for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (resource_id is null or exists (select 1 from resources r where r.id = resource_id and r.user_id = auth.uid()))
    and (moved_from is null or public.owns_task(moved_from))
  );

create table public.resource_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  resource_id uuid not null references public.resources (id) on delete cascade,
  completed_at timestamptz not null default now(),
  constraint resource_completions_user_resource_key unique (user_id, resource_id)
);

alter table public.resource_completions enable row level security;

create policy "Users can read their own resource completions"
  on public.resource_completions for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own resource completions"
  on public.resource_completions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own resource completions"
  on public.resource_completions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.resource_completions from anon, authenticated;
grant select, insert, delete on public.resource_completions to authenticated;
grant all on public.resource_completions to service_role;

create or replace function public.admin_analytics_pipeline_v2()
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'conversion_funnel', jsonb_build_object(
      'landing_viewed', (select count(*) from public.analytics_events where event_name = 'landing_viewed'),
      'checkout_started', (select count(*) from public.analytics_events where event_name = 'checkout_started'),
      'payment_succeeded', (select count(*) from public.analytics_events where event_name = 'payment_succeeded'),
      'resource_completed', (select count(*) from public.analytics_events where event_name = 'resource_completed')
    ),
    'top_completed_resources', coalesce((
      select jsonb_agg(
        jsonb_build_object('resource_id', ranked.resource_id, 'title', ranked.title, 'completions', ranked.completions)
        order by ranked.completions desc, ranked.title
      )
      from (
        select completions.resource_id,
               resources.title,
               count(*) as completions
        from public.resource_completions as completions
        join public.resources as resources on resources.id = completions.resource_id
        group by completions.resource_id, resources.title
        order by count(*) desc, resources.title
        limit 10
      ) as ranked
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.admin_analytics_pipeline_v2() from public, anon, authenticated;
grant execute on function public.admin_analytics_pipeline_v2() to service_role;

-- Analytics rollups and server-only analytics RPCs.
create index if not exists analytics_events_name_created_at_idx
  on public.analytics_events (event_name, created_at desc);

-- A Razorpay retry must not create duplicate payment_succeeded events.
create unique index if not exists analytics_payment_succeeded_once_idx
  on public.analytics_events ((properties ->> 'razorpay_payment_id'))
  where event_name = 'payment_succeeded'
    and properties ? 'razorpay_payment_id';

  grant insert on public.analytics_events to service_role;

create table if not exists public.daily_metrics (
  daily_date date primary key,
  signups bigint not null default 0 check (signups >= 0),
  paid_conversions bigint not null default 0 check (paid_conversions >= 0),
  revenue_inr bigint not null default 0 check (revenue_inr >= 0),
  top_tracks jsonb not null default '[]'::jsonb,
  top_resources jsonb not null default '[]'::jsonb,
  rolled_up_at timestamptz not null default now()
);

alter table public.daily_metrics enable row level security;
revoke all on public.daily_metrics from anon, authenticated;
grant select, insert, update on public.daily_metrics to service_role;

create or replace function public.rollup_daily_metrics(p_date date default (timezone('utc', now())::date - 1))
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_metrics public.daily_metrics;
  v_start timestamptz := p_date::timestamp at time zone 'UTC';
  v_end timestamptz := (p_date + 1)::timestamp at time zone 'UTC';
begin
  insert into public.daily_metrics (
    daily_date,
    signups,
    paid_conversions,
    revenue_inr,
    top_tracks,
    top_resources,
    rolled_up_at
  ) values (
    p_date,
    (select count(*) from public.profiles where created_at >= v_start and created_at < v_end),
    (select count(distinct user_id) from public.payments where status = 'captured' and amount_inr = 5000 and created_at >= v_start and created_at < v_end),
    (select coalesce(sum(amount_inr), 0) from public.payments where status = 'captured' and created_at >= v_start and created_at < v_end),
    coalesce((
      select jsonb_agg(jsonb_build_object('track_slug', ranked.track_slug, 'views', ranked.views) order by ranked.views desc, ranked.track_slug)
      from (
        select properties ->> 'track_slug' as track_slug, count(*) as views
        from public.analytics_events
        where event_name = 'track_opened'
          and created_at >= v_start and created_at < v_end
          and nullif(properties ->> 'track_slug', '') is not null
        group by properties ->> 'track_slug'
        order by count(*) desc, properties ->> 'track_slug'
        limit 10
      ) as ranked
    ), '[]'::jsonb),
    coalesce((
      select jsonb_agg(jsonb_build_object('resource_id', ranked.resource_id, 'title', ranked.title, 'views', ranked.views) order by ranked.views desc, ranked.title)
      from (
        select properties ->> 'resource_id' as resource_id,
               coalesce(nullif(properties ->> 'resource_title', ''), properties ->> 'resource_id') as title,
               count(*) as views
        from public.analytics_events
        where event_name = 'resource_clicked'
          and created_at >= v_start and created_at < v_end
          and nullif(properties ->> 'resource_id', '') is not null
        group by properties ->> 'resource_id', coalesce(nullif(properties ->> 'resource_title', ''), properties ->> 'resource_id')
        order by count(*) desc, coalesce(nullif(properties ->> 'resource_title', ''), properties ->> 'resource_id')
        limit 10
      ) as ranked
    ), '[]'::jsonb),
    now()
  )
  on conflict (daily_date) do update set
    signups = excluded.signups,
    paid_conversions = excluded.paid_conversions,
    revenue_inr = excluded.revenue_inr,
    top_tracks = excluded.top_tracks,
    top_resources = excluded.top_resources,
    rolled_up_at = excluded.rolled_up_at
  returning * into v_metrics;

  return to_jsonb(v_metrics);
end;
$$;

revoke all on function public.rollup_daily_metrics(date) from public, anon, authenticated;
grant execute on function public.rollup_daily_metrics(date) to service_role;

-- All-time totals and top content for the ADMIN_EMAIL-protected reporting page.
create or replace function public.admin_analytics_summary()
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'total_signups', (select count(*) from public.profiles),
    'paid_conversions', (select count(*) from public.profiles where has_paid = true),
    'revenue_inr', (select coalesce(sum(amount_inr), 0) from public.payments where status = 'captured'),
    'top_tracks', coalesce((
      select jsonb_agg(jsonb_build_object('track_slug', ranked.track_slug, 'title', ranked.title, 'views', ranked.views) order by ranked.views desc, ranked.title)
      from (
        select events.properties ->> 'track_slug' as track_slug,
               coalesce(tracks.title, events.properties ->> 'track_slug') as title,
               count(*) as views
        from public.analytics_events as events
        left join public.tracks as tracks on tracks.slug = events.properties ->> 'track_slug'
        where events.event_name = 'track_opened'
          and nullif(events.properties ->> 'track_slug', '') is not null
        group by events.properties ->> 'track_slug', tracks.title
        order by count(*) desc, coalesce(tracks.title, events.properties ->> 'track_slug')
        limit 10
      ) as ranked
    ), '[]'::jsonb),
    'top_resources', coalesce((
      select jsonb_agg(jsonb_build_object('resource_id', ranked.resource_id, 'title', ranked.title, 'views', ranked.views) order by ranked.views desc, ranked.title)
      from (
        select events.properties ->> 'resource_id' as resource_id,
               coalesce(resources.title, max(events.properties ->> 'resource_title'), events.properties ->> 'resource_id') as title,
               count(*) as views
        from public.analytics_events as events
        left join public.resources as resources on resources.id::text = events.properties ->> 'resource_id'
        where events.event_name = 'resource_clicked'
          and nullif(events.properties ->> 'resource_id', '') is not null
        group by events.properties ->> 'resource_id', resources.title
        order by count(*) desc, coalesce(resources.title, max(events.properties ->> 'resource_title'), events.properties ->> 'resource_id')
        limit 10
      ) as ranked
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.admin_analytics_summary() from public, anon, authenticated;
grant execute on function public.admin_analytics_summary() to service_role;

-- DE Launchpad initial schema
create extension if not exists pgcrypto;

create type public.resource_type as enum ('note', 'youtube', 'interview_qa');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  college text,
  semester text,
  has_paid boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  amount_inr integer not null default 5000 check (amount_inr > 0),
  status text not null default 'pending' check (status in ('pending', 'created', 'authorized', 'captured', 'failed', 'refunded')),
  created_at timestamptz not null default now()
);

create table public.tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0
);

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.tracks (id) on delete cascade,
  title text not null,
  resource_type public.resource_type not null,
  content_markdown text,
  external_url text,
  sort_order integer not null default 0,
  constraint resources_content_check check (content_markdown is not null or external_url is not null)
);

create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  event_name text not null,
  properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index payments_user_id_created_at_idx on public.payments (user_id, created_at desc);
create index resources_track_id_sort_order_idx on public.resources (track_id, sort_order);
create index analytics_events_user_id_created_at_idx on public.analytics_events (user_id, created_at desc);

-- Create a profile for each newly registered Auth user. Auth metadata is user-editable,
-- so only non-privileged profile fields are copied here; payment state always starts false.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email, college, semester)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    nullif(new.raw_user_meta_data ->> 'college', ''),
    nullif(new.raw_user_meta_data ->> 'semester', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.payments enable row level security;
alter table public.tracks enable row level security;
alter table public.resources enable row level security;
alter table public.analytics_events enable row level security;

-- A signed-in user can read only their own profile. They cannot grant themselves access:
-- column-level grants exclude has_paid and email from client-side updates.
create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their profile details"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, college, semester) on public.profiles to authenticated;

-- Payment creation and state changes must be performed by a trusted server using
-- the service role after verifying the payment provider webhook/signature.
grant select on public.payments to authenticated;
create policy "Users can read their own payments"
  on public.payments for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Track metadata is public; resource records are available only to paid members.
grant select on public.tracks to anon, authenticated;
create policy "Tracks are readable by everyone"
  on public.tracks for select
  to anon, authenticated
  using (true);

grant select on public.resources to authenticated;
create policy "Paid members can read resources"
  on public.resources for select
  to authenticated
  using (
    exists (
      select 1
      from public.profiles
      where profiles.id = (select auth.uid())
        and profiles.has_paid = true
    )
  );

-- Users may only submit and inspect their own analytics events.
grant select, insert on public.analytics_events to authenticated;
create policy "Users can read their own analytics events"
  on public.analytics_events for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can record their own analytics events"
  on public.analytics_events for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

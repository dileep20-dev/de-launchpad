alter table public.tracks
  add column overview text;

alter table public.resources
  add column module_number integer not null default 1
    check (module_number between 1 and 5);

create table public.track_questions (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.tracks (id) on delete cascade,
  question text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array'),
  correct_index integer not null check (correct_index >= 0 and correct_index < jsonb_array_length(options)),
  explanation text,
  sort_order integer not null default 1
);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  track_id uuid not null references public.tracks (id) on delete cascade,
  score integer not null,
  total integer not null default 10 check (total = 10),
  passed boolean not null,
  certificate_code text unique,
  created_at timestamptz not null default now(),
  constraint quiz_attempts_score_range_check check (score between 0 and total),
  constraint quiz_attempts_pass_mark_check check (passed = (score::numeric * 10 >= total::numeric * 7)),
  constraint quiz_attempts_certificate_check check (
    (passed and certificate_code is not null) or (not passed and certificate_code is null)
  )
);

create index track_questions_track_sort_idx
  on public.track_questions (track_id, sort_order);
create index quiz_attempts_user_track_created_idx
  on public.quiz_attempts (user_id, track_id, created_at desc);

alter table public.track_questions enable row level security;
alter table public.quiz_attempts enable row level security;

create policy "Paid students can read track questions"
  on public.track_questions for select
  to authenticated
  using (
    exists (
      select 1
      from public.profiles
      where profiles.id = (select auth.uid())
        and profiles.has_paid = true
    )
  );

create policy "Users can read their own quiz attempts"
  on public.quiz_attempts for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own failed quiz attempts"
  on public.quiz_attempts for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and not passed
    and certificate_code is null
  );

revoke all on public.track_questions from anon, authenticated;
grant select (id, track_id, question, options, sort_order) on public.track_questions to authenticated;
grant all on public.track_questions to service_role;

revoke all on public.quiz_attempts from anon, authenticated;
grant select, insert on public.quiz_attempts to authenticated;
grant all on public.quiz_attempts to service_role;

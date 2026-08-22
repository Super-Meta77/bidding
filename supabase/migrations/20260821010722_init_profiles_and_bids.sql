-- ---------------------------------------------------------------------------
-- Upwork Bidding — profiles and bids
--
-- Already applied to the "Bidding" project. Safe to re-run: everything is
-- guarded. RLS policies are scoped `to authenticated` and wrap auth.uid() in a
-- scalar subquery so Postgres caches it per statement instead of per row.
-- ---------------------------------------------------------------------------

-- profiles: one row per user, holding the data shown on the Upwork-style
-- applicant card in the app header.
create table if not exists public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  display_name   text        not null default '',
  country        text        not null default '',
  headline       text        not null default '',
  avatar_url     text,
  job_success    integer,
  completed_jobs integer,
  total_hours    integer,
  total_earned   text,
  hourly_rate    numeric(10, 2),
  skills         text[]      not null default '{}',
  updated_at     timestamptz not null default now()
);

-- bids: one row per proposal.
create table if not exists public.bids (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users (id) on delete cascade,
  job_title   text        not null default 'Untitled proposal',
  job_url     text        not null default '',
  proposal_md text        not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Drives the sidebar ordering: this user's bids, newest edit first.
create index if not exists bids_user_updated_idx
  on public.bids (user_id, updated_at desc);

-- Keep updated_at honest.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists bids_set_updated_at on public.bids;
create trigger bids_set_updated_at
  before update on public.bids
  for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Give every new user an empty profile row, so the app never has to handle a
-- missing profile.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill for any user that already existed before this migration.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Row Level Security: a user only ever sees their own rows.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.bids     enable row level security;

drop policy if exists "profiles: read own"   on public.profiles;
drop policy if exists "profiles: insert own" on public.profiles;
drop policy if exists "profiles: update own" on public.profiles;

create policy "profiles: read own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles: insert own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles: update own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "bids: read own"   on public.bids;
drop policy if exists "bids: insert own" on public.bids;
drop policy if exists "bids: update own" on public.bids;
drop policy if exists "bids: delete own" on public.bids;

create policy "bids: read own"
  on public.bids for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "bids: insert own"
  on public.bids for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "bids: update own"
  on public.bids for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "bids: delete own"
  on public.bids for delete
  to authenticated
  using ((select auth.uid()) = user_id);

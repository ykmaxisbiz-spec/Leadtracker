-- Lead follow-up tracker: tables and safety rules.
-- Run this once in Supabase: SQL Editor > New query > paste > Run.

-- 1. Salespeople (one row per login)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now()
);

-- 2. Leads
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  phone text,
  company text,
  source text,
  stage text not null default 'new' check (stage in ('new', 'contacted', 'demo', 'quoted', 'won', 'lost')),
  next_follow_up date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists leads_owner_next_idx on public.leads (owner_id, next_follow_up);

-- 3. Notes about each follow-up
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body text not null check (length(trim(body)) > 0),
  created_at timestamptz not null default now()
);
create index if not exists notes_lead_idx on public.notes (lead_id, created_at desc);

-- Keep updated_at fresh
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists leads_touch on public.leads;
create trigger leads_touch before update on public.leads
for each row execute function public.touch_updated_at();

-- Make a profile row whenever a new login is created
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Safety rules: each salesperson sees and changes ONLY their own data
alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.notes enable row level security;

drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "own leads" on public.leads;
create policy "own leads" on public.leads
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "own notes read" on public.notes;
create policy "own notes read" on public.notes
  for select to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "own notes delete" on public.notes;
create policy "own notes delete" on public.notes
  for delete to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "add notes to own leads" on public.notes;
create policy "add notes to own leads" on public.notes
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.leads l
      where l.id = lead_id and l.owner_id = (select auth.uid())
    )
  );

-- Logged-in users may use these tables (the rules above still apply)
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.leads to authenticated;
grant select, insert, delete on public.notes to authenticated;
revoke all on public.profiles, public.leads, public.notes from anon;

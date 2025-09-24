-- ============================================================
-- FULL SETUP (ONE FILE): Base schema + RLS + Incremental migration + Admin policies
-- Safe/idempotent for Supabase SQL Editor
-- ============================================================

-- 0) Extensions
create extension if not exists pgcrypto;

-- ============================================================
-- 1) BASE SCHEMA
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'adherent',
  club_id uuid,
  partner_id uuid,
  created_at timestamptz default now()
);

create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table if not exists public.adherents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  club_id uuid references public.clubs(id),
  created_at timestamptz default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  adherent_id uuid references public.adherents(id) on delete set null,
  partner_id uuid references public.partners(id) on delete set null,
  amount numeric(12,2) not null,
  cashback numeric(12,2) not null default 0,
  club_commission numeric(12,2) not null default 0,
  created_at timestamptz default now()
);

create table if not exists public.cashback (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid references public.transactions(id) on delete cascade,
  adherent_id uuid references public.adherents(id) on delete cascade,
  amount numeric(12,2) not null,
  created_at timestamptz default now()
);

create table if not exists public.commissions (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid references public.transactions(id) on delete cascade,
  club_id uuid references public.clubs(id) on delete cascade,
  amount numeric(12,2) not null,
  created_at timestamptz default now()
);

create index if not exists idx_transactions_adherent on public.transactions(adherent_id);
create index if not exists idx_transactions_partner on public.transactions(partner_id);

-- ============================================================
-- 2) RLS + BASE POLICIES
-- ============================================================
alter table if exists public.profiles enable row level security;
alter table if exists public.adherents enable row level security;
alter table if exists public.transactions enable row level security;
alter table if exists public.cashback enable row level security;
alter table if exists public.commissions enable row level security;

-- Profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles for select using (
  auth.uid() = id or exists (select 1 from public.profiles p2 where p2.id = auth.uid() and p2.role = 'admin')
);

drop policy if exists "profiles_is_owner_or_admin" on public.profiles;
create policy "profiles_is_owner_or_admin" on public.profiles for all using (
  auth.uid() = id or exists (select 1 from public.profiles p2 where p2.id = auth.uid() and p2.role = 'admin')
);

-- Adherents visiblity
drop policy if exists "adherents_owner_or_club_or_admin" on public.adherents;
create policy "adherents_owner_or_club_or_admin" on public.adherents for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and (p.role = 'admin' or (p.role = 'club' and p.club_id = public.adherents.club_id)))
  or exists (select 1 from public.adherents a where a.user_id = auth.uid() and a.id = public.adherents.id)
);

-- Transactions
drop policy if exists "transactions_visible_to_relevant" on public.transactions;
create policy "transactions_visible_to_relevant" on public.transactions for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  or exists (select 1 from public.partners pa join public.profiles pr on pr.partner_id = pa.id where pr.id = auth.uid() and pa.id = public.transactions.partner_id)
  or exists (select 1 from public.profiles p join public.adherents a on a.club_id = p.club_id where p.id = auth.uid() and p.role = 'club' and a.id = public.transactions.adherent_id)
  or exists (select 1 from public.adherents a where a.user_id = auth.uid() and a.id = public.transactions.adherent_id)
);

-- Cashback
drop policy if exists "cashback_owner_or_club_or_admin" on public.cashback;
create policy "cashback_owner_or_club_or_admin" on public.cashback for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  or exists (select 1 from public.adherents a where a.user_id = auth.uid() and a.id = public.cashback.adherent_id)
  or exists (select 1 from public.profiles p join public.adherents a on a.club_id = p.club_id where p.id = auth.uid() and p.role = 'club' and a.id = public.cashback.adherent_id)
);

-- Commissions
drop policy if exists "commissions_visible" on public.commissions;
create policy "commissions_visible" on public.commissions for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'club' and p.club_id = public.commissions.club_id)
);

-- ============================================================
-- 3) INCREMENTAL MIGRATION (fields + enums + constraints + view)
-- ============================================================

-- Enums
do $$
begin
  if not exists (select 1 from pg_type where typname = 'member_status_enum') then
    create type public.member_status_enum as enum ('active', 'suspended', 'archived');
  end if;

  if not exists (select 1 from pg_type where typname = 'cashback_mode_enum') then
    create type public.cashback_mode_enum as enum ('percent', 'fixed');
  end if;
end$$;

-- Clubs
alter table if exists public.clubs
  add column if not exists type text,
  add column if not exists address text,
  add column if not exists city text,
  add column if not exists postal_code text,
  add column if not exists contact_email text,
  add column if not exists contact_phone text;

create index if not exists clubs_city_idx on public.clubs (city);
create index if not exists clubs_postal_code_idx on public.clubs (postal_code);

-- Partners
alter table if exists public.partners
  add column if not exists category text,
  add column if not exists address text,
  add column if not exists city text,
  add column if not exists postal_code text,
  add column if not exists contact_email text,
  add column if not exists contact_phone text,
  add column if not exists default_cashback_mode public.cashback_mode_enum not null default 'percent',
  add column if not exists default_cashback_value numeric(10,2) not null default 0,
  add column if not exists default_club_commission numeric(10,2) not null default 0,
  add column if not exists iban text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'partners_cashback_value_chk'
      and conrelid = 'public.partners'::regclass
  ) then
    alter table public.partners
      add constraint partners_cashback_value_chk
      check (
        (default_cashback_mode = 'percent' and default_cashback_value >= 0 and default_cashback_value <= 100)
        or (default_cashback_mode = 'fixed' and default_cashback_value >= 0)
      );
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'partners_commission_chk'
      and conrelid = 'public.partners'::regclass
  ) then
    alter table public.partners
      add constraint partners_commission_chk
      check (default_club_commission >= 0);
  end if;
end$$;

create index if not exists partners_city_idx on public.partners (city);
create index if not exists partners_postal_code_idx on public.partners (postal_code);
create index if not exists partners_category_idx on public.partners (category);

-- Adherents
alter table if exists public.adherents
  add column if not exists full_name text,
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists birth_date date,
  add column if not exists status public.member_status_enum not null default 'active';

create unique index if not exists adherents_email_per_club_uniq
  on public.adherents (club_id, lower(email))
  where email is not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'adherents_user_per_club_uniq'
      and conrelid = 'public.adherents'::regclass
  ) then
    alter table public.adherents
      add constraint adherents_user_per_club_uniq unique (club_id, user_id);
  end if;
end$$;

create index if not exists adherents_status_idx on public.adherents (status);
create index if not exists adherents_club_idx on public.adherents (club_id);
create index if not exists adherents_user_idx on public.adherents (user_id);

-- Optional view (if cashback exists)
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'cashback'
  ) then
    execute $view$
      create or replace view public.adherent_cashback_totals as
      select
        a.id as adherent_id,
        coalesce(sum(cb.amount), 0)::numeric(12,2) as total_cashback
      from public.adherents a
      left join public.cashback cb
        on cb.adherent_id = a.id
      group by a.id
    $view$;
  end if;
end$$;

-- ============================================================
-- 4) ADMIN FULL ACCESS
-- ============================================================
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $fn$
  select exists (
    select 1 from public.profiles p where p.id = uid and p.role = 'admin'
  );
$fn$;

revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to anon, authenticated, service_role;

alter table if exists public.profiles enable row level security;
alter table if exists public.adherents enable row level security;
alter table if exists public.transactions enable row level security;
alter table if exists public.cashback enable row level security;
alter table if exists public.commissions enable row level security;

drop policy if exists "profiles_admin_all" on public.profiles;
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_is_owner_or_admin" on public.profiles;
drop policy if exists "profiles_select_own_or_admin" on public.profiles;

create policy "profiles_admin_all" on public.profiles
for all using ( public.is_admin(auth.uid()) ) with check ( true );

create policy "profiles_select_own" on public.profiles
for select using ( auth.uid() = id );

create policy "profiles_update_own" on public.profiles
for update using ( auth.uid() = id ) with check ( auth.uid() = id );

drop policy if exists "adherents_admin_all" on public.adherents;
create policy "adherents_admin_all" on public.adherents
for all using ( public.is_admin(auth.uid()) ) with check ( true );

drop policy if exists "transactions_admin_all" on public.transactions;
create policy "transactions_admin_all" on public.transactions
for all using ( public.is_admin(auth.uid()) ) with check ( true );

drop policy if exists "cashback_admin_all" on public.cashback;
create policy "cashback_admin_all" on public.cashback
for all using ( public.is_admin(auth.uid()) ) with check ( true );

drop policy if exists "commissions_admin_all" on public.commissions;
create policy "commissions_admin_all" on public.commissions
for all using ( public.is_admin(auth.uid()) ) with check ( true );

-- END

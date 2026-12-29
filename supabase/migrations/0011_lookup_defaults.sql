-- ============================================================
-- REDA SUPPLIES — lookup tables for defaults and RLS predicates
-- Standalone migration: safe to run in the Supabase SQL editor.
-- ============================================================

-- ---------- role_codes ----------
create table if not exists public.role_codes (
  code text primary key
);
insert into public.role_codes (code) values ('admin'), ('staff')
on conflict (code) do nothing;

-- ---------- account_statuses ----------
create table if not exists public.account_statuses (
  status text primary key
);
insert into public.account_statuses (status) values
  ('active'),
  ('suspended'),
  ('deactivated'),
  ('pending_invitation')
on conflict (status) do nothing;

-- ---------- statuses (for RLS public read) ----------
create table if not exists public.statuses (
  code text primary key,
  is_public boolean not null default false
);
insert into public.statuses (code, is_public) values
  ('draft', false),
  ('published', true),
  ('archived', false)
on conflict (code) do nothing;

-- Alter profiles columns to use explicit defaults (subqueries are not allowed in DEFAULT)
alter table public.profiles
  alter column role set default 'staff';

alter table public.profiles
  alter column account_status set default 'active';

-- Optional: enforce referential integrity against the lookup tables
-- (run only if existing rows already match valid codes/statuses)
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_role_fkey'
  ) then
    alter table public.profiles
      add constraint profiles_role_fkey
      foreign key (role) references public.role_codes (code);
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'profiles_account_status_fkey'
  ) then
    alter table public.profiles
      add constraint profiles_account_status_fkey
      foreign key (account_status) references public.account_statuses (status);
  end if;
end $$;

-- Update RLS policies for products and articles to use the statuses lookup
drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products
  for select using (
    status in (select code from public.statuses where is_public)
  );

drop policy if exists "articles public read" on public.articles;
create policy "articles public read" on public.articles
  for select using (
    status in (select code from public.statuses where is_public)
  );
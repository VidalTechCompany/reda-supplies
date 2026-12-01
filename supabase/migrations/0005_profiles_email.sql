-- ============================================================
-- REDA SUPPLIES — profiles.email
-- Run after 0001/0002/0003/0004 (supabase db push or SQL editor).
-- Adds an email column to public.profiles, backfills it from
-- auth.users and keeps the two in sync. Idempotent: safe to re-run.
-- ============================================================

-- ---------- column ----------
alter table public.profiles add column if not exists email text;

-- ---------- backfill / resync from auth.users ----------
update public.profiles p
set email = u.email
from auth.users u
where p.id = u.id
  and p.email is distinct from u.email;

-- ---------- uniqueness (only where an email is present) ----------
create unique index if not exists profiles_email_key
  on public.profiles (lower(email))
  where email is not null;

-- ============================================================
-- Keep in sync — new users
-- Replaces the 0001 trigger body so new profiles carry the email.
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ============================================================
-- Keep in sync — email changes on auth.users
-- ============================================================
create or replace function public.sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set email = new.email
  where id = new.id
    and email is distinct from new.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_sync on auth.users;
create trigger on_auth_user_email_sync
  after update of email on auth.users
  for each row execute function public.sync_profile_email();

-- ============================================================
-- Keep in sync — guard against direct edits on profiles
-- The profile email always mirrors auth.users, so a user (or an
-- admin) changing profiles.email directly is reverted to the
-- authoritative value.
-- ============================================================
create or replace function public.profiles_email_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is distinct from old.email then
    select u.email into new.email
    from auth.users u
    where u.id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_email_guard on public.profiles;
create trigger profiles_email_guard
  before update on public.profiles
  for each row execute function public.profiles_email_guard();

-- ============================================================
-- Rollback (manual, if ever needed):
--   drop trigger if exists profiles_email_guard on public.profiles;
--   drop trigger if exists on_auth_user_email_sync on auth.users;
--   drop function if exists public.profiles_email_guard();
--   drop function if exists public.sync_profile_email();
--   drop index if exists public.profiles_email_key;
--   alter table public.profiles drop column if exists email;
-- ============================================================
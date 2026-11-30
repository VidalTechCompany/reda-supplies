-- ============================================================
-- REDA SUPPLIES — initial schema
-- Run in the Supabase SQL editor or via `supabase db push`.
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'staff' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- products ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null,
  category_label text,
  price numeric(12, 2) not null default 0,
  old_price numeric(12, 2),
  short_description text,
  description text,
  image text not null,
  images text[] not null default '{}',
  height text,
  pot_size text,
  stock_quantity integer not null default 0,
  in_stock boolean not null default true,
  featured boolean not null default false,
  bestseller boolean not null default false,
  new_arrival boolean not null default false,
  care_level text not null default 'easy' check (care_level in ('easy', 'moderate', 'advanced')),
  sunlight text,
  watering text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_status_idx on public.products (status);
create index if not exists products_category_idx on public.products (category);
create index if not exists products_featured_idx on public.products (featured);

-- ---------- articles ----------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text,
  cover_image text,
  author text,
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists articles_status_idx on public.articles (status, published_at desc);

-- ---------- enquiries ----------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text,
  full_name text not null,
  phone text not null,
  email text,
  location text,
  product text,
  quantity text,
  message text,
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'won', 'closed')),
  source text not null default 'website',
  assigned_to uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists enquiries_status_idx on public.enquiries (status, created_at desc);
create index if not exists enquiries_assigned_idx on public.enquiries (assigned_to);

-- ---------- enquiry notes ----------
create table if not exists public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  note text not null,
  author uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists enquiry_notes_enquiry_idx on public.enquiry_notes (enquiry_id, created_at);

-- ---------- activity logs ----------
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor text,
  action text not null,
  entity text,
  created_at timestamptz not null default now()
);

create index if not exists activity_logs_created_idx on public.activity_logs (created_at desc);

-- ---------- settings ----------
create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),
  company_name text not null default 'Reda Supplies',
  phone text,
  email text,
  whatsapp text,
  location text,
  updated_at timestamptz not null default now()
);

insert into public.settings (id) values (1) on conflict (id) do nothing;

-- ---------- gallery ----------
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- web push subscriptions ----------
create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  keys jsonb not null,
  created_at timestamptz not null default now()
);

-- ---------- updated_at trigger ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['profiles', 'products', 'articles', 'enquiries', 'settings']
  loop
    execute format(
      'drop trigger if exists %I on public.%I', t || '_set_updated_at', t
    );
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end $$;

-- ---------- new user -> profile ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
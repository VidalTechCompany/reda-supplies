-- ============================================================
-- REDA SUPPLIES — Row Level Security
-- Public catalogue is readable by everyone.
-- Customer enquiry data is never readable by anonymous users.
-- ============================================================

-- ---------- helpers (SECURITY DEFINER avoids RLS recursion) ----------
create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_role() in ('admin', 'staff'), false)
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_role() = 'admin', false)
$$;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.articles enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_notes enable row level security;
alter table public.activity_logs enable row level security;
alter table public.settings enable row level security;
alter table public.gallery_images enable row level security;
alter table public.push_subscriptions enable row level security;

-- ---------- profiles ----------
drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own" on public.profiles
  for select using (id = auth.uid());

drop policy if exists "profiles read for staff" on public.profiles;
create policy "profiles read for staff" on public.profiles
  for select using (public.is_staff());

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "profiles admin update" on public.profiles;
create policy "profiles admin update" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- ---------- products ----------
drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products
  for select using (status = 'published');

drop policy if exists "products staff read" on public.products;
create policy "products staff read" on public.products
  for select using (public.is_staff());

drop policy if exists "products staff write" on public.products;
create policy "products staff write" on public.products
  for all using (public.is_staff()) with check (public.is_staff());

-- ---------- articles ----------
drop policy if exists "articles public read" on public.articles;
create policy "articles public read" on public.articles
  for select using (status = 'published');

drop policy if exists "articles staff read" on public.articles;
create policy "articles staff read" on public.articles
  for select using (public.is_staff());

drop policy if exists "articles staff write" on public.articles;
create policy "articles staff write" on public.articles
  for all using (public.is_staff()) with check (public.is_staff());

-- ---------- enquiries ----------
-- Anyone (including anonymous visitors) may submit an enquiry.
drop policy if exists "enquiries public insert" on public.enquiries;
create policy "enquiries public insert" on public.enquiries
  for insert to anon, authenticated with check (true);

-- Only staff may read or change enquiries.
drop policy if exists "enquiries staff read" on public.enquiries;
create policy "enquiries staff read" on public.enquiries
  for select using (public.is_staff());

drop policy if exists "enquiries staff update" on public.enquiries;
create policy "enquiries staff update" on public.enquiries
  for update using (public.is_staff()) with check (public.is_staff());

drop policy if exists "enquiries staff delete" on public.enquiries;
create policy "enquiries staff delete" on public.enquiries
  for delete using (public.is_staff());

-- ---------- enquiry notes ----------
drop policy if exists "notes staff all" on public.enquiry_notes;
create policy "notes staff all" on public.enquiry_notes
  for all using (public.is_staff()) with check (public.is_staff());

-- ---------- activity logs ----------
drop policy if exists "logs staff read" on public.activity_logs;
create policy "logs staff read" on public.activity_logs
  for select using (public.is_staff());

drop policy if exists "logs staff insert" on public.activity_logs;
create policy "logs staff insert" on public.activity_logs
  for insert with check (public.is_staff());

-- ---------- settings ----------
drop policy if exists "settings public read" on public.settings;
create policy "settings public read" on public.settings
  for select using (true);

drop policy if exists "settings admin write" on public.settings;
create policy "settings admin write" on public.settings
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- gallery ----------
drop policy if exists "gallery public read" on public.gallery_images;
create policy "gallery public read" on public.gallery_images
  for select using (true);

drop policy if exists "gallery staff write" on public.gallery_images;
create policy "gallery staff write" on public.gallery_images
  for all using (public.is_staff()) with check (public.is_staff());

-- ---------- push subscriptions ----------
drop policy if exists "push own read" on public.push_subscriptions;
create policy "push own read" on public.push_subscriptions
  for select using (user_id = auth.uid());

drop policy if exists "push own insert" on public.push_subscriptions;
create policy "push own insert" on public.push_subscriptions
  for insert with check (user_id = auth.uid());

drop policy if exists "push own delete" on public.push_subscriptions;
create policy "push own delete" on public.push_subscriptions
  for delete using (user_id = auth.uid());
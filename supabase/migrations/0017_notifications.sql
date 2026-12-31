-- ============================================================
-- REDA SUPPLIES — In-app notifications
-- ============================================================

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  type text not null default 'info' check (type in ('info', 'success', 'warning', 'error')),
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);
create index if not exists notifications_unread_idx on public.notifications (user_id) where is_read = false;

alter table public.notifications enable row level security;

-- Users can read their own notifications
create policy notifications_self_read on public.notifications
  for select using (auth.uid() = user_id);

-- Users can mark their own notifications as read
create policy notifications_self_update on public.notifications
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Staff can insert notifications for any user (server-side via service role)
create policy notifications_staff_insert on public.notifications
  for insert with check (public.is_staff());

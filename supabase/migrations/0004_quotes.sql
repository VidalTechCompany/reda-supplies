-- ============================================================
-- REDA SUPPLIES — Quotation cart & request system
-- Run after 0001/0002/0003 (supabase db push or SQL editor).
-- Adds purchasable product metadata, quotation tables, an atomic
-- SECURITY DEFINER submission function and Row Level Security.
-- ============================================================

-- ---------- product purchase metadata ----------
alter table public.products add column if not exists variants text[] not null default '{}';
alter table public.products add column if not exists unit text not null default 'seedling';
alter table public.products add column if not exists min_order_qty integer not null default 1;

-- ---------- quote_requests ----------
create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  submission_token uuid not null unique,
  full_name text not null,
  phone text not null,
  email text,
  location text not null,
  instructions text,
  status text not null default 'NEW'
    check (status in ('NEW', 'UNDER_REVIEW', 'QUOTED', 'ACCEPTED', 'REJECTED', 'COMPLETED', 'CLOSED')),
  assigned_to uuid references public.profiles(id) on delete set null,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists quote_requests_status_idx on public.quote_requests (status, created_at desc);
create index if not exists quote_requests_assigned_idx on public.quote_requests (assigned_to);
create index if not exists quote_requests_created_idx on public.quote_requests (created_at desc);

-- ---------- quote_request_items (historical snapshots) ----------
create table if not exists public.quote_request_items (
  id uuid primary key default gen_random_uuid(),
  quote_request_id uuid not null references public.quote_requests(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_slug text,
  variant text not null default 'Standard',
  unit text not null default 'seedling',
  unit_price numeric(12, 2) not null default 0,
  approved_price numeric(12, 2),
  quantity integer not null check (quantity > 0),
  min_order_qty integer not null default 1,
  image text,
  created_at timestamptz not null default now(),
  unique (quote_request_id, product_id, variant)
);

create index if not exists quote_request_items_request_idx on public.quote_request_items (quote_request_id);

-- ---------- quote_request_notes (internal) ----------
create table if not exists public.quote_request_notes (
  id uuid primary key default gen_random_uuid(),
  quote_request_id uuid not null references public.quote_requests(id) on delete cascade,
  note text not null,
  author uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists quote_request_notes_request_idx on public.quote_request_notes (quote_request_id, created_at);

-- ---------- quote_request_status_history ----------
create table if not exists public.quote_request_status_history (
  id uuid primary key default gen_random_uuid(),
  quote_request_id uuid not null references public.quote_requests(id) on delete cascade,
  from_status text,
  to_status text not null,
  changed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists quote_request_status_history_request_idx
  on public.quote_request_status_history (quote_request_id, created_at);

-- ---------- updated_at trigger for quote_requests ----------
drop trigger if exists quote_requests_set_updated_at on public.quote_requests;
create trigger quote_requests_set_updated_at
  before update on public.quote_requests
  for each row execute function public.set_updated_at();

-- ============================================================
-- Atomic submission function
-- Re-queries products, validates publication/availability/MOQ and
-- prices from the database (never the browser). Inserts the request
-- and all line items in one transaction. Idempotent per token.
-- ============================================================
create or replace function public.submit_quote_request(
  p_token uuid,
  p_full_name text,
  p_phone text,
  p_email text,
  p_location text,
  p_instructions text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_ref text;
  v_existing uuid;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_variant text;
  v_total integer := 0;
begin
  if p_token is null then
    raise exception 'missing_token';
  end if;
  if p_full_name is null or length(trim(p_full_name)) < 2 then
    raise exception 'invalid_name';
  end if;
  if p_phone is null or p_phone !~ '^[+()0-9[:space:]-]{7,20}$' then
    raise exception 'invalid_phone';
  end if;
  if p_location is null or length(trim(p_location)) < 2 then
    raise exception 'invalid_location';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'empty_cart';
  end if;
  if jsonb_array_length(p_items) > 100 then
    raise exception 'too_many_items';
  end if;

  -- Idempotency: a retried submission returns the original reference.
  select id into v_existing from public.quote_requests where submission_token = p_token;
  if v_existing is not null then
    select reference into v_ref from public.quote_requests where id = v_existing;
    return jsonb_build_object('reference', v_ref, 'duplicate', true);
  end if;

  v_ref := 'REDA-Q-' || to_char(now(), 'YYYYMMDD') || '-' ||
           upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.quote_requests (reference, submission_token, full_name, phone, email, location, instructions)
  values (
    v_ref,
    p_token,
    trim(p_full_name),
    trim(p_phone),
    nullif(trim(coalesce(p_email, '')), ''),
    trim(p_location),
    nullif(trim(coalesce(p_instructions, '')), '')
  )
  returning id into v_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := coalesce((v_item ->> 'quantity')::integer, 0);
    v_variant := coalesce(nullif(trim(v_item ->> 'variant'), ''), 'Standard');

    if v_qty <= 0 then
      raise exception 'invalid_quantity';
    end if;

    select * into v_product from public.products
      where id = (v_item ->> 'id')::uuid
      for share;

    if not found then
      raise exception 'product_missing';
    end if;
    if v_product.status <> 'published' then
      raise exception 'product_unpublished';
    end if;
    if not v_product.in_stock then
      raise exception 'product_out_of_stock';
    end if;
    if v_qty < greatest(1, v_product.min_order_qty) then
      raise exception 'below_min_order';
    end if;
    if v_product.stock_quantity < v_qty then
      raise exception 'insufficient_stock';
    end if;

    insert into public.quote_request_items (
      quote_request_id, product_id, product_name, product_slug,
      variant, unit, unit_price, quantity, min_order_qty, image
    ) values (
      v_id, v_product.id, v_product.name, v_product.slug,
      v_variant, v_product.unit, v_product.price, v_qty,
      greatest(1, v_product.min_order_qty), v_product.image
    );

    v_total := v_total + v_qty;
  end loop;

  insert into public.quote_request_status_history (quote_request_id, from_status, to_status)
  values (v_id, null, 'NEW');

  return jsonb_build_object('reference', v_ref, 'duplicate', false, 'items', v_total);
end;
$$;

revoke all on function public.submit_quote_request(uuid, text, text, text, text, text, jsonb) from public;
grant execute on function public.submit_quote_request(uuid, text, text, text, text, text, jsonb) to anon, authenticated;

-- ============================================================
-- Row Level Security — customers can never read quotation data.
-- Only the SECURITY DEFINER function above can insert rows.
-- Staff (admin/staff) can read and manage everything.
-- ============================================================
alter table public.quote_requests enable row level security;
alter table public.quote_request_items enable row level security;
alter table public.quote_request_notes enable row level security;
alter table public.quote_request_status_history enable row level security;

-- quote_requests
drop policy if exists "quote_requests staff read" on public.quote_requests;
create policy "quote_requests staff read" on public.quote_requests
  for select using (public.is_staff());

drop policy if exists "quote_requests staff update" on public.quote_requests;
create policy "quote_requests staff update" on public.quote_requests
  for update using (public.is_staff()) with check (public.is_staff());

drop policy if exists "quote_requests staff delete" on public.quote_requests;
create policy "quote_requests staff delete" on public.quote_requests
  for delete using (public.is_staff());

-- quote_request_items
drop policy if exists "quote_request_items staff read" on public.quote_request_items;
create policy "quote_request_items staff read" on public.quote_request_items
  for select using (public.is_staff());

drop policy if exists "quote_request_items staff update" on public.quote_request_items;
create policy "quote_request_items staff update" on public.quote_request_items
  for update using (public.is_staff()) with check (public.is_staff());

drop policy if exists "quote_request_items staff delete" on public.quote_request_items;
create policy "quote_request_items staff delete" on public.quote_request_items
  for delete using (public.is_staff());

-- quote_request_notes
drop policy if exists "quote_request_notes staff all" on public.quote_request_notes;
create policy "quote_request_notes staff all" on public.quote_request_notes
  for all using (public.is_staff()) with check (public.is_staff());

-- quote_request_status_history
drop policy if exists "quote_request_status_history staff all" on public.quote_request_status_history;
create policy "quote_request_status_history staff all" on public.quote_request_status_history
  for all using (public.is_staff()) with check (public.is_staff());
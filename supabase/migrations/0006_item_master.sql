-- ============================================================
-- REDA SUPPLIES — Item / Price / UOM Master + bulk import
-- Run via `supabase db push` or the Supabase SQL editor.
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- divisions ----------
create table if not exists public.divisions (
  code text primary key,
  name text not null,
  sort_order integer not null default 0,
  active boolean not null default true
);

insert into public.divisions (code, name, sort_order) values
  ('TREE_NURSERY', 'Tree Nursery', 1),
  ('SEEDLINGS', 'Seedlings', 2),
  ('FARM_INPUTS', 'Farm Inputs', 3)
on conflict (code) do nothing;

-- ---------- suppliers ----------
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  phone text,
  email text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- item subgroups ----------
create table if not exists public.item_subgroups (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  division_id text references public.divisions(code) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- uoms ----------
create table if not exists public.uoms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  allows_decimal boolean not null default true,
  base_unit_id uuid references public.uoms(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.uoms (code, name, description, allows_decimal)
values
  ('PCs', 'Pieces', 'Individual pieces', true),
  ('WHOLE', 'Whole', 'Whole units', true)
on conflict (code) do nothing;

-- ---------- tax codes ----------
create table if not exists public.tax_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text,
  rate numeric(5, 2),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.tax_codes (code, name, rate) values
  ('0', 'Zero rated', 0),
  ('16', 'Standard rate', 16)
on conflict (code) do nothing;

-- ---------- price lists ----------
create table if not exists public.price_lists (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.price_lists (code, name, description) values
  ('RETAIL', 'Retail', 'Retail counter pricing'),
  ('WHOLESALE', 'Wholesale', 'Wholesale / trade pricing'),
  ('INSTITUTIONAL', 'Institutional', 'Institutional & bulk pricing')
on conflict (code) do nothing;

-- ---------- items ----------
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  item_no text not null unique,
  description text not null,
  pack_size numeric(14, 3),
  uom_id uuid references public.uoms(id) on delete set null,
  units_per_pack numeric(14, 3),
  purchasing_cost numeric(14, 2),
  avg_cost numeric(14, 2),
  tax_code_id uuid references public.tax_codes(id) on delete set null,
  trade_price_code text,
  supplier_id uuid references public.suppliers(id) on delete set null,
  legacy_status text,
  status text not null default 'unpublished' check (status in ('unpublished', 'published', 'archived')),
  subgroup_id uuid references public.item_subgroups(id) on delete set null,
  division_id text references public.divisions(code) on delete set null,
  item_type text not null default 'StockItem' check (item_type in ('StockItem', 'Service')),
  hs_code text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists items_status_idx on public.items (status);
create index if not exists items_division_idx on public.items (division_id);
create index if not exists items_supplier_idx on public.items (supplier_id);
create index if not exists items_subgroup_idx on public.items (subgroup_id);
create index if not exists items_type_idx on public.items (item_type);

-- A published item must belong to a division.
create or replace function public.items_publish_guard()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' and new.division_id is null then
    raise exception 'Cannot publish item % without a division', new.item_no;
  end if;
  new.is_published := new.status = 'published';
  return new;
end;
$$;

drop trigger if exists items_publish_guard_trg on public.items;
create trigger items_publish_guard_trg
  before insert or update on public.items
  for each row execute function public.items_publish_guard();

-- ---------- item uoms ----------
create table if not exists public.item_uoms (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  uom_id uuid not null references public.uoms(id) on delete restrict,
  pack_size numeric(14, 3),
  units_per_pack numeric(14, 3),
  is_default boolean not null default false,
  is_purchasing boolean not null default false,
  is_selling boolean not null default false,
  review_status text not null default 'ok' check (review_status in ('ok', 'review', 'invalid')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (item_id, uom_id)
);

create index if not exists item_uoms_item_idx on public.item_uoms (item_id);

-- ---------- item uom prices ----------
create table if not exists public.item_uom_prices (
  id uuid primary key default gen_random_uuid(),
  item_uom_id uuid not null references public.item_uoms(id) on delete cascade,
  price_list_id uuid not null references public.price_lists(id) on delete restrict,
  purchasing_cost numeric(14, 2),
  avg_cost numeric(14, 2),
  selling_price numeric(14, 2),
  trade_price_code text,
  tax_code_id uuid references public.tax_codes(id) on delete set null,
  currency text not null default 'KES',
  effective_date date not null default current_date,
  expiry_date date,
  status text not null default 'active' check (status in ('active', 'expired', 'disabled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (item_uom_id, price_list_id, effective_date)
);

create index if not exists item_uom_prices_item_uom_idx on public.item_uom_prices (item_uom_id);
create index if not exists item_uom_prices_list_idx on public.item_uom_prices (price_list_id);

-- ---------- import batches ----------
create table if not exists public.item_import_batches (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  file_type text not null,
  mode text not null check (mode in ('create', 'update', 'upsert')),
  status text not null default 'staged' check (status in ('staged', 'dry_run', 'committed', 'failed')),
  total_rows integer not null default 0,
  inserted_count integer not null default 0,
  updated_count integer not null default 0,
  skipped_count integer not null default 0,
  failed_count integer not null default 0,
  error_report jsonb not null default '[]'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists item_import_batches_created_idx on public.item_import_batches (created_at desc);

-- ---------- import rows (staging) ----------
create table if not exists public.item_import_rows (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.item_import_batches(id) on delete cascade,
  row_number integer not null,
  item_no text,
  raw_data jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending', 'valid', 'invalid', 'inserted', 'updated', 'skipped', 'failed')),
  errors jsonb not null default '[]'::jsonb,
  item_id uuid references public.items(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists item_import_rows_batch_idx on public.item_import_rows (batch_id, row_number);

-- ---------- audit logs ----------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor text,
  action text not null,
  entity text,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_created_idx on public.audit_logs (created_at desc);
create index if not exists audit_logs_entity_idx on public.audit_logs (entity, entity_id);

-- ---------- updated_at triggers ----------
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
  foreach t in array array[
    'suppliers', 'item_subgroups', 'uoms', 'tax_codes', 'price_lists',
    'items', 'item_uoms', 'item_uom_prices'
  ]
  loop
    execute format('drop trigger if exists %I on public.%I', t || '_set_updated_at', t);
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end $$;

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.divisions enable row level security;
alter table public.suppliers enable row level security;
alter table public.item_subgroups enable row level security;
alter table public.uoms enable row level security;
alter table public.tax_codes enable row level security;
alter table public.price_lists enable row level security;
alter table public.items enable row level security;
alter table public.item_uoms enable row level security;
alter table public.item_uom_prices enable row level security;
alter table public.item_import_batches enable row level security;
alter table public.item_import_rows enable row level security;
alter table public.audit_logs enable row level security;

-- Master data is staff-only (readable + writable by staff/admin).
do $$
declare
  t text;
begin
  foreach t in array array[
    'divisions', 'suppliers', 'item_subgroups', 'uoms', 'tax_codes',
    'price_lists', 'items', 'item_uoms', 'item_uom_prices',
    'item_import_batches', 'item_import_rows', 'audit_logs'
  ]
  loop
    execute format('drop policy if exists %I on public.%I', t || '_staff_read', t);
    execute format(
      'create policy %I on public.%I for select using (public.is_staff())', t || '_staff_read', t
    );
    execute format('drop policy if exists %I on public.%I', t || '_staff_write', t);
    execute format(
      'create policy %I on public.%I for all using (public.is_staff()) with check (public.is_staff())',
      t || '_staff_write', t
    );
  end loop;
end $$;

-- ============================================================
-- Atomic import commit
-- Receives fully-validated, lookup-resolved rows as JSONB and
-- inserts/updates items, item_uoms and prices in one transaction.
-- p_rows: [{ item_no, description, pack_size, uom_id, units_per_pack,
--   purchasing_cost, avg_cost, tax_code_id, trade_price_code, supplier_id,
--   legacy_status, subgroup_id, item_type, hs_code, division_id, status }]
-- Returns { inserted, updated, skipped, failed }
-- ============================================================
create or replace function public.commit_item_import(
  p_batch_id uuid,
  p_price_list_id uuid,
  p_rows jsonb,
  p_mode text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r jsonb;
  v_item_id uuid;
  v_item_uom_id uuid;
  v_inserted int := 0;
  v_updated int := 0;
  v_skipped int := 0;
  v_failed int := 0;
  v_exists boolean;
begin
  if not public.is_staff() then
    raise exception 'Not authorised';
  end if;

  for r in select * from jsonb_array_elements(p_rows)
  loop
    begin
      select id into v_item_id from public.items where item_no = r->>'item_no';

      if v_item_id is null and p_mode = 'update' then
        v_skipped := v_skipped + 1;
        continue;
      end if;

      if v_item_id is not null and p_mode = 'create' then
        v_skipped := v_skipped + 1;
        continue;
      end if;

      if v_item_id is null then
        insert into public.items (
          item_no, description, pack_size, uom_id, units_per_pack,
          purchasing_cost, avg_cost, tax_code_id, trade_price_code,
          supplier_id, legacy_status, status, subgroup_id, division_id,
          item_type, hs_code
        ) values (
          r->>'item_no', r->>'description', (r->>'pack_size')::numeric,
          (r->>'uom_id')::uuid, (r->>'units_per_pack')::numeric,
          (r->>'purchasing_cost')::numeric, (r->>'avg_cost')::numeric,
          (r->>'tax_code_id')::uuid, nullif(r->>'trade_price_code', ''),
          (r->>'supplier_id')::uuid, nullif(r->>'legacy_status', ''),
          coalesce(nullif(r->>'status', ''), 'unpublished'),
          (r->>'subgroup_id')::uuid, (r->>'division_id')::text,
          coalesce(nullif(r->>'item_type', ''), 'StockItem'),
          nullif(r->>'hs_code', '')
        )
        returning id into v_item_id;
        v_inserted := v_inserted + 1;
      else
        update public.items set
          description = r->>'description',
          pack_size = (r->>'pack_size')::numeric,
          uom_id = (r->>'uom_id')::uuid,
          units_per_pack = (r->>'units_per_pack')::numeric,
          purchasing_cost = (r->>'purchasing_cost')::numeric,
          avg_cost = (r->>'avg_cost')::numeric,
          tax_code_id = (r->>'tax_code_id')::uuid,
          trade_price_code = nullif(r->>'trade_price_code', ''),
          supplier_id = (r->>'supplier_id')::uuid,
          legacy_status = nullif(r->>'legacy_status', ''),
          subgroup_id = (r->>'subgroup_id')::uuid,
          division_id = (r->>'division_id')::text,
          item_type = coalesce(nullif(r->>'item_type', ''), 'StockItem'),
          hs_code = nullif(r->>'hs_code', '')
        where id = v_item_id;
        v_updated := v_updated + 1;
      end if;

      -- item <-> uom
      select id into v_item_uom_id from public.item_uoms
        where item_id = v_item_id and uom_id = (r->>'uom_id')::uuid;

      if v_item_uom_id is null and (r->>'uom_id') is not null then
        insert into public.item_uoms (item_id, uom_id, pack_size, units_per_pack, is_default, is_purchasing, is_selling, review_status)
        values (
          v_item_id, (r->>'uom_id')::uuid, (r->>'pack_size')::numeric,
          (r->>'units_per_pack')::numeric, true, true, false,
          case when coalesce((r->>'units_per_pack')::numeric, 0) = 0 then 'review' else 'ok' end
        )
        returning id into v_item_uom_id;
      elsif v_item_uom_id is not null then
        update public.item_uoms set
          pack_size = (r->>'pack_size')::numeric,
          units_per_pack = (r->>'units_per_pack')::numeric,
          review_status = case when coalesce((r->>'units_per_pack')::numeric, 0) = 0 then 'review' else review_status end
        where id = v_item_uom_id;
      end if;

      -- price (only when a price list is supplied)
      if p_price_list_id is not null and v_item_uom_id is not null then
        insert into public.item_uom_prices (
          item_uom_id, price_list_id, purchasing_cost, avg_cost, selling_price,
          trade_price_code, tax_code_id, currency, effective_date, status
        ) values (
          v_item_uom_id, p_price_list_id, (r->>'purchasing_cost')::numeric,
          (r->>'avg_cost')::numeric, null, nullif(r->>'trade_price_code', ''),
          (r->>'tax_code_id')::uuid, 'KES', current_date, 'active'
        )
        on conflict (item_uom_id, price_list_id, effective_date) do update set
          purchasing_cost = excluded.purchasing_cost,
          avg_cost = excluded.avg_cost,
          trade_price_code = excluded.trade_price_code,
          tax_code_id = excluded.tax_code_id;
      end if;

    exception when others then
      v_failed := v_failed + 1;
    end;
  end loop;

  update public.item_import_batches
    set status = 'committed',
        inserted_count = v_inserted,
        updated_count = v_updated,
        skipped_count = v_skipped,
        failed_count = v_failed,
        completed_at = now()
  where id = p_batch_id;

  return jsonb_build_object(
    'inserted', v_inserted,
    'updated', v_updated,
    'skipped', v_skipped,
    'failed', v_failed
  );
end;
$$;
-- ============================================================
-- REDA SUPPLIES — Price list bulk import
-- Run via `supabase db push` or the Supabase SQL editor.
-- ============================================================

-- Atomic price import commit.
-- Receives fully-validated, lookup-resolved rows as JSONB and
-- upserts into item_uom_prices keyed on (item_uom_id, price_list_id, effective_date).
-- p_rows: [{ item_no, uom_code, price_list_code, selling_price, purchasing_cost,
--   avg_cost, currency, effective_date, expiry_date, status, tax_code_code, trade_price_code }]
-- Returns { inserted, updated, skipped, failed }
create or replace function public.commit_price_import(
  p_batch_id uuid,
  p_rows jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r jsonb;
  v_item_uom_id uuid;
  v_price_list_id uuid;
  v_tax_code_id uuid;
  v_inserted int := 0;
  v_updated int := 0;
  v_skipped int := 0;
  v_failed int := 0;
begin
  if not public.is_staff() then
    raise exception 'Not authorised';
  end if;

  for r in select * from jsonb_array_elements(p_rows)
  loop
    begin
      -- Resolve item_uom_id from item_no + uom_code
      select iu.id into v_item_uom_id
      from public.item_uoms iu
      join public.items i on i.id = iu.item_id
      join public.uoms u on u.id = iu.uom_id
      where i.item_no = r->>'item_no'
        and u.code = r->>'uom_code';

      if v_item_uom_id is null then
        v_skipped := v_skipped + 1;
        continue;
      end if;

      -- Resolve price_list_id from code
      select id into v_price_list_id
      from public.price_lists
      where code = r->>'price_list_code';

      if v_price_list_id is null then
        v_skipped := v_skipped + 1;
        continue;
      end if;

      -- Resolve optional tax_code_id from code
      select id into v_tax_code_id
      from public.tax_codes
      where code = coalesce(nullif(r->>'tax_code_code', ''), '0');

      insert into public.item_uom_prices (
        item_uom_id, price_list_id, purchasing_cost, avg_cost, selling_price,
        trade_price_code, tax_code_id, currency, effective_date, expiry_date, status
      ) values (
        v_item_uom_id, v_price_list_id,
        (r->>'purchasing_cost')::numeric, (r->>'avg_cost')::numeric, (r->>'selling_price')::numeric,
        nullif(r->>'trade_price_code', ''), v_tax_code_id,
        coalesce(r->>'currency', 'KES'), (r->>'effective_date')::date,
        nullif(r->>'expiry_date', '')::date,
        coalesce(nullif(r->>'status', ''), 'active')
      )
      on conflict (item_uom_id, price_list_id, effective_date) do update set
        purchasing_cost = excluded.purchasing_cost,
        avg_cost = excluded.avg_cost,
        selling_price = excluded.selling_price,
        trade_price_code = excluded.trade_price_code,
        tax_code_id = excluded.tax_code_id,
        currency = excluded.currency,
        expiry_date = excluded.expiry_date,
        status = excluded.status,
        updated_at = now();

      if r->>'id' is null then
        v_inserted := v_inserted + 1;
      else
        v_updated := v_updated + 1;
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

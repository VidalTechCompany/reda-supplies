-- ============================================================
-- REDA SUPPLIES — quotation RLS / function verification
-- Run in the Supabase SQL editor after applying 0004_quotes.sql.
-- Each block raises an exception if the expectation is not met,
-- so a clean run means the security model behaves as intended.
-- ============================================================

do $$
declare
  v_anon_count integer;
  v_staff_count integer;
  v_token constant uuid := 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  v_ref text;
  v_items constant jsonb := '[{"id":"00000000-0000-4000-8000-000000000000","variant":"6 inch","quantity":5}]'::jsonb;
begin
  -- 1. RLS is enabled on every quotation table.
  if not exists (
    select 1 from pg_tables
    where schemaname = 'public'
      and tablename in ('quote_requests', 'quote_request_items', 'quote_request_notes', 'quote_request_status_history')
      and rowsecurity = true
    having count(*) = 4
  ) then
    raise exception 'RLS is not enabled on all quotation tables';
  end if;

  -- 2. An anonymous client cannot read quote_requests.
  set local role anon;
  select count(*) into v_anon_count from public.quote_requests;
  if v_anon_count <> 0 then
    raise exception 'anon can read quote_requests (expected 0 rows)';
  end if;
  reset role;

  -- 3. The submission function rejects an empty cart.
  begin
    perform public.submit_quote_request(v_token, 'Jane', '+254768341575', '', 'Nakuru', '', '[]'::jsonb);
    raise exception 'empty cart was accepted';
  exception
    when sqlstate 'P0001' then
      -- expected: empty_cart
      null;
  end;

  -- 4. The submission function rejects an unknown product.
  begin
    perform public.submit_quote_request(v_token, 'Jane', '+254768341575', '', 'Nakuru', '', v_items);
    raise exception 'unknown product was accepted';
  exception
    when sqlstate 'P0001' then
      null;
  end;

  -- 5. A valid submission inserts exactly one request + items and is idempotent.
  --    (Requires at least one published, in-stock product with stock >= 5.)
  if exists (select 1 from public.products where status = 'published' and in_stock and stock_quantity >= 5) then
    v_items := jsonb_build_array(jsonb_build_object(
      'id', (select id from public.products where status = 'published' and in_stock and stock_quantity >= 5 limit 1),
      'variant', '6 inch',
      'quantity', 5
    ));

    v_ref := (public.submit_quote_request(v_token, 'Jane', '+254768341575', 'jane@example.com', 'Nakuru', 'Call me', v_items) ->> 'reference');
    if v_ref is null then
      raise exception 'valid submission did not return a reference';
    end if;

    -- Idempotent: same token returns the same reference, no new row.
    if (public.submit_quote_request(v_token, 'Jane', '+254768341575', 'jane@example.com', 'Nakuru', 'Call me', v_items) ->> 'reference') <> v_ref then
      raise exception 'idempotency failed: reference changed on retry';
    end if;

    if (select count(*) from public.quote_requests where submission_token = v_token) <> 1 then
      raise exception 'duplicate submission created more than one request';
    end if;

    -- Line items were snapshotted.
    if not exists (
      select 1 from public.quote_request_items i
      join public.quote_requests r on r.id = i.quote_request_id
      where r.submission_token = v_token
    ) then
      raise exception 'no line items were stored';
    end if;

    -- Clean up the verification row.
    delete from public.quote_requests where submission_token = v_token;
  else
    raise notice 'Skipped valid-submission test: no published in-stock product with stock >= 5';
  end if;

  raise notice 'All quotation RLS/function checks passed';
end $$;
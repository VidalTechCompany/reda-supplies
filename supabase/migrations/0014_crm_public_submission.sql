-- ============================================================
-- REDA SUPPLIES — Customer Experience Centre public submission
-- (Phase: /customer-experience pages)
-- - Anyone may submit feedback (anonymous or with a profile)
-- - Anyone may submit complaint cases (case_type = 'COMPLAINT')
-- - Anyone may submit improvement actions
-- - Support tickets are tracked by public tracking token
-- ============================================================

-- Lookup a support ticket by its public tracking token.
-- Security definer so the public tracking page can look up a
-- ticket by token without exposing the table to anon RLS.
create or replace function public.get_support_ticket_by_token(p_token text)
returns public.support_tickets
language sql
security definer
set search_path = public
as $$
  select * from public.support_tickets where tracking_token = p_token;
$$;

revoke all on function public.get_support_ticket_by_token(text) from public;
grant execute on function public.get_support_ticket_by_token(text) to anon, authenticated;

-- crm_feedback: public insert (feedback may be anonymous)
drop policy if exists "anyone can insert crm_feedback" on public.crm_feedback;
create policy "anyone can insert crm_feedback" on public.crm_feedback
  for insert to anon, authenticated with check (true);

-- crm_cases: public insert limited to complaints
drop policy if exists "anyone can insert complaint cases" on public.crm_cases;
create policy "anyone can insert complaint cases" on public.crm_cases
  for insert to anon, authenticated with check (case_type = 'COMPLAINT');

-- crm_improvement_actions: public insert
drop policy if exists "anyone can insert crm_improvement_actions" on public.crm_improvement_actions;
create policy "anyone can insert crm_improvement_actions" on public.crm_improvement_actions
  for insert to anon, authenticated with check (true);
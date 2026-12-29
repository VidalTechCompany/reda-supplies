-- ============================================================
-- REDA SUPPLIES — RLS for CRM tables (Phase 2 follow-up)
-- Staff (admin/staff) only access to the CRM data.
-- ============================================================

do $$
declare
  t text;
begin
  foreach t in array array[
    'orders',
    'invoices',
    'crm_interactions',
    'crm_cases',
    'crm_case_messages',
    'crm_case_assignments',
    'crm_case_attachments',
    'crm_case_history',
    'crm_feedback',
    'crm_improvement_actions',
    'crm_improvement_sources',
    'crm_improvement_complaint_sources',
    'crm_surveys',
    'crm_survey_questions',
    'crm_survey_responses',
    'crm_notification_logs'
  ]
  loop
    execute format(
      'drop policy if exists "%s staff select" on public.%I',
      t, t
    );
    execute format(
      'create policy "%s staff select" on public.%I for select using (public.is_staff())',
      t, t
    );

    execute format(
      'drop policy if exists "%s staff all" on public.%I',
      t, t
    );
    execute format(
      'create policy "%s staff all" on public.%I for all using (public.is_staff()) with check (public.is_staff())',
      t, t
    );
  end loop;
end $$;

-- ============================================================
-- REDA SUPPLIES — CRM tables (Phase 2)
-- Orders, invoices, interactions, cases, feedback,
-- improvement actions, surveys and notification logs.
-- ============================================================

-- ---------- orders ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  branch_id uuid references public.branches (id) on delete set null,
  division_id text references public.divisions (code) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  ordered_at timestamptz not null default now(),
  total numeric(12, 2) not null default 0,
  notes text,
  constraint orders_customer_not_null check (customer_id is not null)
);

-- ---------- invoices ----------
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  quote_request_id uuid references public.quote_requests (id) on delete set null,
  order_id uuid references public.orders (id) on delete set null,
  invoice_number text not null unique,
  status text not null default 'draft' check (status in ('draft', 'sent', 'paid', 'void')),
  issued_at timestamptz not null default now(),
  due_at date,
  total numeric(12, 2) not null default 0,
  notes text
);

-- ---------- crm_interactions ----------
create table if not exists public.crm_interactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  channel text not null default 'manual' check (channel in ('website', 'telephone', 'whatsapp', 'email', 'sales_visit', 'branch_visit', 'customer_care', 'manual')),
  direction text not null default 'inbound' check (direction in ('inbound', 'outbound')),
  subject text not null,
  summary text,
  employee_id uuid references public.profiles (id) on delete set null,
  branch_id uuid references public.branches (id) on delete set null,
  division_id text references public.divisions (code) on delete set null,
  occurred_at timestamptz not null default now(),
  quotation_id uuid references public.quote_requests (id) on delete set null,
  order_id uuid references public.orders (id) on delete set null,
  case_id uuid references public.crm_cases (id) on delete set null,
  constraint crm_interactions_customer_not_null check (customer_id is not null)
);

-- ---------- crm_cases ----------
create table if not exists public.crm_cases (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  case_type text not null default 'GENERAL_ENQUIRY' check (case_type in ('GENERAL_ENQUIRY', 'PRODUCT_ENQUIRY', 'PRODUCT_QUALITY', 'TREE_NURSERY', 'SEEDLINGS', 'DELIVERY', 'PAYMENT_ASSISTANCE', 'ORDER_ASSISTANCE', 'SALES', 'AFTER_SALES', 'COMPLAINT')),
  status text not null default 'NEW' check (status in ('NEW', 'TRIAGED', 'ASSIGNED', 'IN_PROGRESS', 'AWAITING_CUSTOMER', 'ESCALATED', 'RESOLVED', 'CLOSED')),
  priority text not null default 'MEDIUM' check (priority in ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  branch_id uuid references public.branches (id) on delete set null,
  division_id text references public.divisions (code) on delete set null,
  employee_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  constraint crm_cases_customer_not_null check (customer_id is not null)
);

-- ---------- crm_case_messages ----------
create table if not exists public.crm_case_messages (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.crm_cases (id) on delete cascade,
  sender_id uuid references public.profiles (id) on delete set null,
  body text not null,
  is_customer_visible boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- crm_case_assignments ----------
create table if not exists public.crm_case_assignments (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.crm_cases (id) on delete cascade,
  employee_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'assignee' check (role in ('assignee', 'observer')),
  assigned_at timestamptz not null default now()
);

-- ---------- crm_case_attachments ----------
create table if not exists public.crm_case_attachments (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.crm_cases (id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text
);

-- ---------- crm_case_history ----------
create table if not exists public.crm_case_history (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.crm_cases (id) on delete cascade,
  event text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------- crm_feedback ----------
create table if not exists public.crm_feedback (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.profiles (id) on delete set null,
  category text not null,
  product_or_service text,
  rating int check (rating between 1 and 5),
  description text,
  suggestion text,
  is_anonymous boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- crm_improvement_actions ----------
create table if not exists public.crm_improvement_actions (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  title text not null,
  problem_statement text not null,
  root_cause text,
  proposed_action text not null,
  responsible_department text,
  branch_id uuid references public.branches (id) on delete set null,
  division_id text references public.divisions (code) on delete set null,
  assigned_employee_id uuid references public.profiles (id) on delete set null,
  priority text not null default 'MEDIUM' check (priority in ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  approval_status text not null default 'SUBMITTED' check (approval_status in ('SUBMITTED', 'UNDER_REVIEW', 'PENDING_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'IMPLEMENTED', 'VERIFIED', 'CLOSED', 'REJECTED', 'DEFERRED')),
  target_completion_date date,
  success_indicator text,
  implementation_evidence text,
  outcome text,
  completion_date date,
  created_at timestamptz not null default now()
);

-- ---------- crm_improvement_sources (feedback) ----------
create table if not exists public.crm_improvement_sources (
  id uuid primary key default gen_random_uuid(),
  improvement_id uuid not null references public.crm_improvement_actions (id) on delete cascade,
  feedback_id uuid references public.crm_feedback (id) on delete set null
);

-- ---------- crm_improvement_sources (complaints) ----------
create table if not exists public.crm_improvement_complaint_sources (
  id uuid primary key default gen_random_uuid(),
  improvement_id uuid not null references public.crm_improvement_actions (id) on delete cascade,
  complaint_id uuid references public.crm_cases (id) on delete cascade
);

-- ---------- crm_surveys ----------
create table if not exists public.crm_surveys (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- crm_survey_questions ----------
create table if not exists public.crm_survey_questions (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid not null references public.crm_surveys (id) on delete cascade,
  question_text text not null,
  question_type text not null default 'short_text' check (question_type in ('star', 'multiple_choice', 'yes_no', 'short_text', 'long_text')),
  options jsonb,
  required boolean not null default true,
  sort_order int not null default 0
);

-- ---------- crm_survey_responses ----------
create table if not exists public.crm_survey_responses (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid not null references public.crm_surveys (id) on delete cascade,
  customer_id uuid references public.profiles (id) on delete set null,
  answers jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now()
);

-- ---------- crm_notification_logs ----------
create table if not exists public.crm_notification_logs (
  id uuid primary key default gen_random_uuid(),
  notification_type text not null,
  recipient text not null,
  channel text not null default 'email' check (channel in ('email', 'whatsapp')),
  payload jsonb not null default '{}'::jsonb,
  sent_at timestamptz not null default now()
);

-- Indexes for common lookups
create index if not exists idx_crm_interactions_customer on public.crm_interactions (customer_id);
create index if not exists idx_crm_cases_customer on public.crm_cases (customer_id);
create index if not exists idx_crm_feedback_customer on public.crm_feedback (customer_id);
create index if not exists idx_crm_improvement_actions_reference on public.crm_improvement_actions (reference);
create index if not exists idx_crm_surveys_id on public.crm_surveys (id);
create index if not exists idx_crm_survey_questions_survey on public.crm_survey_questions (survey_id);
create index if not exists idx_crm_survey_responses_survey on public.crm_survey_responses (survey_id);

-- RLS enable (policies to be added in a follow-up migration)
alter table public.orders enable row level security;
alter table public.invoices enable row level security;
alter table public.crm_interactions enable row level security;
alter table public.crm_cases enable row level security;
alter table public.crm_case_messages enable row level security;
alter table public.crm_case_assignments enable row level security;
alter table public.crm_case_attachments enable row level security;
alter table public.crm_case_history enable row level security;
alter table public.crm_feedback enable row level security;
alter table public.crm_improvement_actions enable row level security;
alter table public.crm_improvement_sources enable row level security;
alter table public.crm_surveys enable row level security;
alter table public.crm_survey_questions enable row level security;
alter table public.crm_survey_responses enable row level security;
alter table public.crm_notification_logs enable row level security;

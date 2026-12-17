-- 0007_customer_care_payments.sql
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  full_name text not null,
  phone text not null,
  email text,
  customer_code text,
  category text not null,
  subject text not null,
  description text not null,
  quotation_ref text,
  status text not null default 'NEW',
  tracking_token text unique not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payment_submissions (
  id uuid primary key default gen_random_uuid(),
  customer_code text not null,
  mpesa_receipt text not null,
  amount numeric not null,
  payment_phone text not null,
  payment_date date not null,
  invoice_ref text,
  proof_url text,
  status text not null default 'PENDING_VERIFICATION',
  created_at timestamptz not null default now()
);

alter table public.support_tickets enable row level security;
alter table public.payment_submissions enable row level security;

create policy "Anyone can insert support tickets" on public.support_tickets for insert with check (true);
create policy "Anyone can insert payment submissions" on public.payment_submissions for insert with check (true);

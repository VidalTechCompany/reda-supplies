-- qr code management tables
create table if not exists qr_codes (
  id uuid primary key default gen_random_uuid(),
  public_code text not null unique,
  name text not null,
  description text,
  purpose text,
  destination_type text not null,
  destination_path text,
  custom_destination_url text,
  branch_id uuid,
  division_id uuid,
  location_name text,
  campaign_id uuid,
  status text not null default 'active',
  starts_at timestamptz,
  expires_at timestamptz,
  created_by uuid,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);

create table if not exists qr_scan_events (
  id uuid primary key default gen_random_uuid(),
  qr_code_id uuid not null references qr_codes(id) on delete cascade,
  scanned_at timestamptz not null default now(),
  branch_id uuid,
  division_id uuid,
  destination_type text,
  device_category text,
  referrer_domain text,
  anonymous_session_key text,
  campaign_id uuid
);

create table if not exists qr_campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  start_date date,
  end_date date,
  status text not null default 'active',
  created_by uuid,
  created_at timestamptz not null default now()
);

create table if not exists qr_print_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  template_type text not null,
  configuration jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_qr_codes_public_code on qr_codes(public_code);
create index if not exists idx_qr_scan_events_qr on qr_scan_events(qr_code_id);
create index if not exists idx_qr_scan_events_scanned_at on qr_scan_events(scanned_at);

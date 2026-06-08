-- ============================================
-- Spectre CRM — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- Leads table
create table if not exists leads (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  name text not null,
  email text not null,
  company text,
  market text check (market in ('CA','DE','AU')) default 'CA',
  package text check (package in ('Starter','Growth','Infrastructure')) default 'Growth',
  stage text check (stage in ('Inbound','Qualified','Proposal','Won','Lost')) default 'Inbound',
  ai_score numeric(3,1) default 0,
  source text default 'Form',
  notes text,
  call_booked_at timestamptz,
  value integer default 997
);

-- Activities table
create table if not exists activities (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  lead_id uuid references leads(id) on delete cascade,
  type text check (type in ('score','stage_change','booking','proposal','close','webhook')),
  message text not null,
  agent text default 'System'
);

-- Clients table
create table if not exists clients (
  id uuid default gen_random_uuid() primary key,
  lead_id uuid references leads(id),
  name text not null,
  email text not null,
  company text,
  market text,
  package text,
  value integer,
  build_start timestamptz default now(),
  build_days_total integer default 7,
  status text check (status in ('building','review','delivered','active')) default 'building',
  notes text
);

-- Enable Row Level Security
alter table leads enable row level security;
alter table activities enable row level security;
alter table clients enable row level security;

-- Allow all for authenticated users (tighten as needed)
create policy "Allow all for authenticated" on leads for all using (true);
create policy "Allow all for authenticated" on activities for all using (true);
create policy "Allow all for authenticated" on clients for all using (true);

-- Realtime (optional - enables live updates)
alter publication supabase_realtime add table leads;
alter publication supabase_realtime add table activities;

-- ============================================
-- Optional: Seed with demo data
-- ============================================
insert into leads (name, email, company, market, package, stage, ai_score, source, value) values
  ('James Okafor',   'james@ecomstore.ca',  'EcomStore',         'CA', 'Growth',         'Inbound',   9.0, 'Form',     997),
  ('Priya Mehta',    'priya@coach.au',      'Coaching Studio',   'AU', 'Starter',        'Inbound',   6.0, 'Form',     297),
  ('Felix Wagner',   'felix@wagnerco.de',   'Wagner Co.',        'DE', 'Infrastructure', 'Inbound',   8.0, 'WhatsApp', 2500),
  ('Sara Lindqvist', 'sara@realty.ca',      'Realty Group',      'CA', 'Growth',         'Qualified', 9.0, 'Form',     997),
  ('Tariq Hassan',   'tariq@recr.au',       'Recruit AU',        'AU', 'Growth',         'Qualified', 7.0, 'Form',     997),
  ('Mei Lin',        'mei@studypath.ca',    'StudyPath',         'CA', 'Growth',         'Proposal',  10.0,'Form',     997),
  ('Ahmad Karimi',   'ahmad@healthde.eu',   'Health Clinic Berlin','DE','Starter',       'Won',       8.5, 'Cal.com',  297);

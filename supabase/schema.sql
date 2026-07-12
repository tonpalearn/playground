-- BabyAndMom Readiness App Supabase schema
-- Run this in Supabase SQL editor before deploying with real persistence.

create extension if not exists pgcrypto;

create table if not exists public.readiness_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  contact text not null,
  source text,
  answers jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  segment text not null,
  score integer not null check (score >= 0 and score <= 100),
  tags text[] not null default '{}',
  id_ref text,
  checklist_url text,
  line_user_id text,
  ticket_code text,
  line_followed_at timestamptz,
  line_last_event_at timestamptz,
  checklist_delivered_at timestamptz,
  checklist_delivery_status text,
  consent boolean not null default false,
  user_agent text,
  ip_hint text
);

-- Safe migrations for projects where the table already exists.
alter table public.readiness_leads add column if not exists id_ref text;
alter table public.readiness_leads add column if not exists checklist_url text;
alter table public.readiness_leads add column if not exists line_user_id text;
alter table public.readiness_leads add column if not exists ticket_code text;
alter table public.readiness_leads add column if not exists line_followed_at timestamptz;
alter table public.readiness_leads add column if not exists line_last_event_at timestamptz;
alter table public.readiness_leads add column if not exists checklist_delivered_at timestamptz;
alter table public.readiness_leads add column if not exists checklist_delivery_status text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'readiness_leads_id_ref_allowed_chk'
      and conrelid = 'public.readiness_leads'::regclass
  ) then
    alter table public.readiness_leads
      add constraint readiness_leads_id_ref_allowed_chk
      check (
        id_ref is null
        or id_ref in ('preconception', 'pregnancy', 'infertility', 'postpartum')
      );
  end if;
end $$;

create index if not exists readiness_leads_created_at_idx on public.readiness_leads (created_at desc);
create index if not exists readiness_leads_segment_idx on public.readiness_leads (segment);
create index if not exists readiness_leads_tags_idx on public.readiness_leads using gin (tags);
create index if not exists readiness_leads_id_ref_idx on public.readiness_leads (id_ref);
create index if not exists readiness_leads_line_user_id_idx on public.readiness_leads (line_user_id);
create unique index if not exists readiness_leads_ticket_code_uidx on public.readiness_leads (ticket_code) where ticket_code is not null;
create index if not exists readiness_leads_checklist_delivery_status_idx on public.readiness_leads (checklist_delivery_status);
create index if not exists readiness_leads_checklist_delivered_at_idx on public.readiness_leads (checklist_delivered_at desc);

alter table public.readiness_leads enable row level security;

-- This app writes through server-side Supabase service role only.
-- No public anon insert/select policy is required.

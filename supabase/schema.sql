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
  consent boolean not null default false,
  user_agent text,
  ip_hint text
);

create index if not exists readiness_leads_created_at_idx on public.readiness_leads (created_at desc);
create index if not exists readiness_leads_segment_idx on public.readiness_leads (segment);
create index if not exists readiness_leads_tags_idx on public.readiness_leads using gin (tags);
create index if not exists readiness_leads_id_ref_idx on public.readiness_leads (id_ref);
create index if not exists readiness_leads_line_user_id_idx on public.readiness_leads (line_user_id);

-- Safe migrations for projects where the table already exists.
alter table public.readiness_leads add column if not exists id_ref text;
alter table public.readiness_leads add column if not exists checklist_url text;
alter table public.readiness_leads add column if not exists line_user_id text;

alter table public.readiness_leads enable row level security;

-- This app writes through server-side Supabase service role only.
-- No public anon insert/select policy is required.

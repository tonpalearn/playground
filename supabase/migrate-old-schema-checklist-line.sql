-- BabyAndMom Readiness App
-- Migration from the original readiness_leads schema to checklist PDF + LINE OA support.
-- Safe to run multiple times in Supabase SQL Editor.
--
-- What this adds:
--   - id_ref: customer/checklist reference such as preconception, pregnancy, infertility, postpartum
--   - checklist_url: resolved PDF checklist URL/path for the lead
--   - line_user_id: LINE Messaging API userId when the OA webhook can bind it
--   - ticket_code: short code shown to customer after form submit; customer types it in LINE OA
--   - delivery tracking fields for future LINE delivery auditing
--   - indexes for CRM/webhook lookup
--
-- IMPORTANT:
--   This script does not recreate or drop the existing table/data.
--   It only ALTERs the existing public.readiness_leads table.

begin;

create extension if not exists pgcrypto;

-- Guardrail: fail early with a clear error if the old table has not been created yet.
do $$
begin
  if to_regclass('public.readiness_leads') is null then
    raise exception 'public.readiness_leads does not exist. Run supabase/schema.sql first, then rerun this migration.';
  end if;
end $$;

alter table public.readiness_leads
  add column if not exists id_ref text,
  add column if not exists checklist_url text,
  add column if not exists line_user_id text,
  add column if not exists ticket_code text,
  add column if not exists line_followed_at timestamptz,
  add column if not exists line_last_event_at timestamptz,
  add column if not exists checklist_delivered_at timestamptz,
  add column if not exists checklist_delivery_status text;

-- Keep id_ref values predictable when present.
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

-- Backfill id_ref for old leads as best-effort from stored answers/result.
-- This is intentionally conservative and only fills rows where id_ref is still null.
update public.readiness_leads
set id_ref = case
  when lower(coalesce(answers->>'stage', '')) in ('pregnant', 'pregnancy')
    or lower(coalesce(segment, '')) like '%pregnan%'
    or segment like '%ตั้งครรภ์%'
    then 'pregnancy'
  when lower(coalesce(answers->>'stage', '')) in ('postpartum', 'breastfeeding')
    or lower(coalesce(segment, '')) like '%postpartum%'
    or lower(coalesce(segment, '')) like '%breast%'
    or segment like '%หลังคลอด%'
    or segment like '%ให้นม%'
    then 'postpartum'
  when lower(coalesce(answers->>'stage', '')) in ('ivf', 'iui', 'infertility', 'trying12plus')
    or lower(coalesce(answers->>'treatment', '')) in ('ivfplan', 'iuiplan', 'clinic')
    or lower(coalesce(segment, '')) like '%ivf%'
    or lower(coalesce(segment, '')) like '%icsi%'
    or lower(coalesce(segment, '')) like '%iui%'
    or lower(coalesce(segment, '')) like '%infert%'
    or segment like '%มีบุตรยาก%'
    then 'infertility'
  when lower(coalesce(answers->>'stage', '')) in ('planning', 'preconception', 'trying', 'trying6')
    or lower(coalesce(segment, '')) like '%trying%'
    or lower(coalesce(segment, '')) like '%preconception%'
    or segment like '%เตรียม%'
    then 'preconception'
  else null
end
where id_ref is null;

-- Backfill checklist URL/path from id_ref. App can convert relative paths to full NEXT_PUBLIC_SITE_URL links.
update public.readiness_leads
set checklist_url = case id_ref
  when 'preconception' then '/checklists/preconception.pdf'
  when 'pregnancy' then '/checklists/pregnancy.pdf'
  when 'infertility' then '/checklists/infertility.pdf'
  when 'postpartum' then '/checklists/postpartum.pdf'
  else checklist_url
end
where checklist_url is null
  and id_ref is not null;

create index if not exists readiness_leads_id_ref_idx on public.readiness_leads (id_ref);
create index if not exists readiness_leads_line_user_id_idx on public.readiness_leads (line_user_id);
create unique index if not exists readiness_leads_ticket_code_uidx on public.readiness_leads (ticket_code) where ticket_code is not null;
create index if not exists readiness_leads_checklist_delivery_status_idx on public.readiness_leads (checklist_delivery_status);
create index if not exists readiness_leads_checklist_delivered_at_idx on public.readiness_leads (checklist_delivered_at desc);

comment on column public.readiness_leads.id_ref is 'Canonical checklist reference: preconception, pregnancy, infertility, postpartum.';
comment on column public.readiness_leads.checklist_url is 'PDF checklist URL/path resolved for this lead.';
comment on column public.readiness_leads.line_user_id is 'LINE Messaging API userId when the OA webhook/LIFF flow can bind this lead.';
comment on column public.readiness_leads.ticket_code is 'Short customer-facing code used to claim the correct PDF checklist in LINE OA.';
comment on column public.readiness_leads.line_followed_at is 'Timestamp when the LINE OA follow/bind event was observed.';
comment on column public.readiness_leads.line_last_event_at is 'Timestamp of the most recent LINE webhook event for this lead/user.';
comment on column public.readiness_leads.checklist_delivered_at is 'Timestamp when the checklist was sent or marked delivered.';
comment on column public.readiness_leads.checklist_delivery_status is 'Delivery status such as pending, sent, failed, fallback_menu.';

alter table public.readiness_leads enable row level security;

commit;

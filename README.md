# BabyAndMom Readiness App

Production-ready Next.js app for the BabyAndMom Fertility & Mom Readiness Quiz.

## Stack

- Next.js App Router + TypeScript
- Vercel deployment target
- Supabase Postgres persistence through server-side BFF API routes
- Mobile-first responsive UI
- Claim-safe wellness/supplement copy

## What it does

1. Real customer-facing form for “เช็กความพร้อมก่อนมีลูก”
2. Captures name, LINE/phone, readiness answers, consent, and optional note
3. Generates stage/result/tags server-side
4. POSTs lead through BFF route `/api/leads`
5. Saves to Supabase only — no fake customer success path
6. Returns a customer-facing `ticket_code` after Supabase insert succeeds
7. Customer adds LINE OA and types the ticket code to receive the correct PDF checklist
8. Provides `/api/admin/leads` for latest real Supabase leads

## Local dev

```bash
cd /Users/ckawin/hermes/projects/BabyAndMom/readiness-app
cp .env.example .env.local
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

Health check:

```text
http://localhost:3000/api/health
```

## Required production configuration

This is now a real Supabase-backed customer form. If `SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` is missing, `/api/leads` returns `503 SUPABASE_NOT_CONFIGURED` and the customer form shows a setup error instead of pretending the lead was saved.

## Secret-safe setup for this Supabase project

This repo is already configured for Supabase project URL:

```text
https://aqklpnjzgtpqotxebthn.supabase.co
```

Do not commit or paste `SUPABASE_SERVICE_ROLE_KEY` into files, GitHub, or client code. To configure local `.env.local` and optionally push env vars to Vercel without printing the key, run:

```bash
./scripts/setup-env.sh
```

Security note: if a service role key was shared in chat, screenshots, or logs, rotate it in Supabase before production traffic.

## Supabase setup

### New project

1. Create a Supabase project.
2. Open SQL Editor.
3. Run `supabase/schema.sql`.
4. Add Vercel environment variables:

```bash
SUPABASE_URL=https://aqklpnjzgtpqotxebthn.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
ADMIN_API_TOKEN=choose-a-secret-token
NEXT_PUBLIC_LINE_OA_URL=https://lin.ee/YOUR_LINE_OA
NEXT_PUBLIC_SITE_URL=https://bam-ai-quiz.vercel.app
LINE_CHANNEL_SECRET=YOUR_LINE_CHANNEL_SECRET
LINE_CHANNEL_ACCESS_TOKEN=YOUR_LINE_CHANNEL_ACCESS_TOKEN
```

Important: `SUPABASE_SERVICE_ROLE_KEY` is only used in server-side API routes. Never expose it in client code.

### Existing database migration

If your Supabase project already has the old `readiness_leads` table, run this file in Supabase SQL Editor instead of dropping/recreating the table:

```text
supabase/migrate-old-schema-checklist-line.sql
```

It only uses `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, creates indexes, and backfills `id_ref` / `checklist_url` from old `answers` / `segment` values when possible.

## LINE OA Checklist Bot

Webhook endpoint:

```text
https://bam-ai-quiz.vercel.app/api/line/webhook
```

LINE setup:

1. LINE Developers → Messaging API → Webhook URL = endpoint above.
2. Enable webhook.
3. Set Vercel env vars `LINE_CHANNEL_SECRET` and `LINE_CHANNEL_ACCESS_TOKEN`.
4. Use `NEXT_PUBLIC_SITE_URL=https://bam-ai-quiz.vercel.app` so PDF links in LINE point to production.

Checklist PDFs are served from:

```text
/checklists/preconception.pdf
/checklists/pregnancy.pdf
/checklists/infertility.pdf
/checklists/postpartum.pdf
```

Supported `id_ref` values:

| id_ref | PDF checklist |
|---|---|
| `preconception` | เตรียมมีลูก |
| `pregnancy` | กำลังตั้งครรภ์ |
| `infertility` | มีบุตรยาก / IVF / ICSI |
| `postpartum` | หลังคลอด / ให้นม |

Important LINE limitation: a normal LINE OA `follow` webhook does not reliably include arbitrary website `id_ref` from an add-friend link. This implementation now avoids that weak point: the web form issues a unique `ticket_code` such as `BAM-ABC-123`; after adding LINE OA, the customer types that ticket code and the bot looks up the lead in Supabase, binds `line_user_id`, and replies with the PDF checklist that matches that lead's `id_ref`.

## BFF API design

### `POST /api/leads`

Payload:

```json
{
  "name": "คุณเมย์",
  "contact": "maybaby",
  "consent": true,
  "source": "readiness-app",
  "answers": {
    "stage": "ivf",
    "age": "35plus",
    "concern": "lining",
    "treatment": "ivfplan"
  }
}
```

Response:

```json
{
  "ok": true,
  "mode": "supabase",
  "lead": {
    "ticket_code": "BAM-ABC-123"
  },
  "result": {},
  "nurture": []
}
```

### `GET /api/admin/leads`

- Returns latest 50 leads.
- If `ADMIN_API_TOKEN` is set, call with header:

```bash
Authorization: Bearer YOUR_ADMIN_API_TOKEN
```

## Deploy to GitHub + Vercel

```bash
git init
git add -A
git commit -m "Initial BabyAndMom readiness app"
gh repo create upwellness/babyandmom-readiness-app --private --source=. --remote=origin --push
```

Then import `upwellness/babyandmom-readiness-app` in Vercel and set env vars above.

## Claim safety

Avoid:

- กินแล้วท้อง
- เพิ่มโอกาส IVF กี่ %
- รักษา PCOS / endometriosis / มีบุตรยาก
- ทำให้ไข่ดีขึ้นแน่นอน

Use:

- สนับสนุนโภชนาการ
- เตรียมความพร้อมด้านโภชนาการ
- ใช้ร่วมกับการดูแลจากแพทย์
- ข้อมูลเพื่อการศึกษา ไม่ใช่การวินิจฉัยหรือรักษา

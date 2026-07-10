#!/usr/bin/env bash
set -euo pipefail

PROJECT_URL="https://aqklpnjzgtpqotxebthn.supabase.co"

cat <<'MSG'
BabyAndMom env setup
- This script writes .env.local locally and can push env vars to Vercel.
- It will NOT print your Supabase service role key.
- If this key was shared in chat/logs, rotate it in Supabase before production.
MSG

read -r -p "LINE OA URL [https://lin.ee/YOUR_LINE_OA]: " LINE_OA
LINE_OA="${LINE_OA:-https://lin.ee/YOUR_LINE_OA}"
read -r -p "ADMIN_API_TOKEN [auto-generate]: " ADMIN_API_TOKEN
if [[ -z "${ADMIN_API_TOKEN}" ]]; then
  ADMIN_API_TOKEN="$(openssl rand -hex 24)"
fi
read -r -s -p "SUPABASE_SERVICE_ROLE_KEY: " SERVICE_KEY
printf '\n'
if [[ -z "${SERVICE_KEY}" ]]; then
  echo "Missing SUPABASE_SERVICE_ROLE_KEY" >&2
  exit 1
fi

cat > .env.local <<EOF
SUPABASE_URL=${PROJECT_URL}
SUPABASE_SERVICE_ROLE_KEY=${SERVICE_KEY}
ADMIN_API_TOKEN=${ADMIN_API_TOKEN}
NEXT_PUBLIC_LINE_OA_URL=${LINE_OA}
NEXT_PUBLIC_SITE_URL=https://bam-ai-quiz.vercel.app
LINE_CHANNEL_SECRET=
LINE_CHANNEL_ACCESS_TOKEN=
EOF
chmod 600 .env.local

echo "Wrote .env.local with restricted permissions."

if command -v vercel >/dev/null 2>&1; then
  read -r -p "Push these env vars to Vercel project now? [y/N]: " PUSH_VERCEL
  if [[ "${PUSH_VERCEL}" =~ ^[Yy]$ ]]; then
    printf '%s' "${PROJECT_URL}" | vercel env add SUPABASE_URL production
    printf '%s' "${SERVICE_KEY}" | vercel env add SUPABASE_SERVICE_ROLE_KEY production
    printf '%s' "${ADMIN_API_TOKEN}" | vercel env add ADMIN_API_TOKEN production
    printf '%s' "${LINE_OA}" | vercel env add NEXT_PUBLIC_LINE_OA_URL production
    printf '%s' "https://bam-ai-quiz.vercel.app" | vercel env add NEXT_PUBLIC_SITE_URL production
    echo "Add LINE_CHANNEL_SECRET and LINE_CHANNEL_ACCESS_TOKEN manually in Vercel after creating the LINE Messaging API channel."
    echo "Added production env vars to Vercel. Repeat for preview/development if needed."
  fi
else
  echo "Vercel CLI not installed. Install with: npm i -g vercel"
fi

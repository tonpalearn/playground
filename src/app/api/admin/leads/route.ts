import { NextResponse } from "next/server";
import { buildNurture, resultProfiles } from "@/lib/quiz";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

function authorized(request: Request) {
  const token = process.env.ADMIN_API_TOKEN;
  if (!token) return true;
  const header = request.headers.get("authorization") || "";
  return header === `Bearer ${token}`;
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "SUPABASE_NOT_CONFIGURED", message: "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel." },
      { status: 503 },
    );
  }

  const { data, error } = await supabase
    .from("readiness_leads")
    .select("id, created_at, name, contact, source, segment, score, tags, result, id_ref, checklist_url, ticket_code, checklist_delivery_status, line_user_id")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Supabase select error", { code: error.code, message: error.message, details: error.details });
    return NextResponse.json({ ok: false, error: "SUPABASE_SELECT_FAILED", message: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, mode: "supabase", leads: data, nurture: buildNurture(resultProfiles.ivf) });
}

import { NextResponse } from "next/server";
import { buildNurture, resultProfiles } from "@/lib/quiz";
import { demoLeads, getSupabaseAdmin } from "@/lib/supabaseAdmin";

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
    const fallback = demoLeads.length
      ? demoLeads
      : [{
          id: "demo_seed",
          created_at: new Date().toISOString(),
          name: "คุณเมย์",
          contact: "maybaby",
          segment: resultProfiles.ivf.segment,
          score: resultProfiles.ivf.score,
          tags: [...resultProfiles.ivf.tags, "LINE_CAPTURED"],
          result: resultProfiles.ivf,
          source: "demo",
        }];
    return NextResponse.json({ ok: true, mode: "demo", leads: fallback.slice(0, 50), nurture: buildNurture(resultProfiles.ivf) });
  }

  const { data, error } = await supabase
    .from("readiness_leads")
    .select("id, created_at, name, contact, source, segment, score, tags, result")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Supabase select error", error);
    return NextResponse.json({ ok: false, error: "SUPABASE_SELECT_FAILED" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, mode: "supabase", leads: data });
}

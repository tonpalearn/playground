import { NextResponse } from "next/server";
import { z } from "zod";
import { buildNurture, evaluateAnswers } from "@/lib/quiz";
import { demoLeads, getSupabaseAdmin } from "@/lib/supabaseAdmin";

const payloadSchema = z.object({
  name: z.string().trim().min(1).max(80),
  contact: z.string().trim().min(1).max(120),
  consent: z.boolean().default(false),
  source: z.string().trim().max(120).optional(),
  answers: z.record(z.string()).default({}),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "INVALID_PAYLOAD", details: parsed.error.flatten() }, { status: 400 });
  }

  const { name, contact, consent, source, answers } = parsed.data;
  const result = evaluateAnswers(answers);
  const record = {
    name,
    contact,
    consent,
    source: source || "web",
    answers,
    result,
    segment: result.segment,
    score: result.score,
    tags: [...result.tags, "LINE_CAPTURED"],
    user_agent: request.headers.get("user-agent") || undefined,
    ip_hint: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  };

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const demoRecord = { id: `demo_${Date.now()}`, created_at: new Date().toISOString(), ...record };
    demoLeads.unshift(demoRecord);
    return NextResponse.json({ ok: true, mode: "demo", lead: demoRecord, result, nurture: buildNurture(result) });
  }

  const { data, error } = await supabase
    .from("readiness_leads")
    .insert(record)
    .select("id, created_at, name, contact, segment, score, tags, result")
    .single();

  if (error) {
    console.error("Supabase insert error", error);
    return NextResponse.json({ ok: false, error: "SUPABASE_INSERT_FAILED" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, mode: "supabase", lead: data, result, nurture: buildNurture(result) });
}

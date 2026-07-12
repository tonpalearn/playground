import { NextResponse } from "next/server";
import { z } from "zod";
import { buildNurture, evaluateAnswers } from "@/lib/quiz";
import { checklistIdForResultKey, checklistUrl } from "@/lib/checklists";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { generateTicketCode } from "@/lib/tickets";

const payloadSchema = z.object({
  name: z.string().trim().min(1, "กรุณากรอกชื่อ").max(80),
  contact: z.string().trim().min(1, "กรุณากรอก LINE ID หรือเบอร์โทร").max(120),
  consent: z.literal(true, { errorMap: () => ({ message: "ต้องยินยอมก่อนส่งข้อมูล" }) }),
  source: z.string().trim().max(120).optional(),
  answers: z.object({
    stage: z.string().min(1),
    age: z.string().min(1),
    concern: z.string().min(1),
    treatment: z.string().min(1),
  }),
  note: z.string().trim().max(500).optional(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "INVALID_PAYLOAD", details: parsed.error.flatten() }, { status: 400 });
  }

  const { name, contact, consent, source, answers, note } = parsed.data;
  const result = evaluateAnswers(answers);
  const checklistId = checklistIdForResultKey(result.key);
  const siteUrl = request.headers.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || undefined;
  const pdfUrl = checklistUrl(siteUrl, checklistId);
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        error: "SUPABASE_NOT_CONFIGURED",
        message: "ยังไม่ได้ตั้งค่า SUPABASE_URL หรือ SUPABASE_SERVICE_ROLE_KEY ใน Vercel Environment Variables",
      },
      { status: 503 },
    );
  }

  const maxAttempts = 5;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const ticketCode = generateTicketCode();
    const record = {
      name,
      contact,
      consent,
      source: source || "customer-form",
      answers: { ...answers, note: note || "" },
      result,
      segment: result.segment,
      score: result.score,
      tags: [...result.tags, "CUSTOMER_FORM_SUBMITTED", "LINE_CAPTURED", `CHECKLIST_${checklistId.toUpperCase()}`, "TICKET_CODE_ISSUED"],
      id_ref: checklistId,
      checklist_url: pdfUrl,
      ticket_code: ticketCode,
      checklist_delivery_status: "pending_ticket",
      user_agent: request.headers.get("user-agent") || undefined,
      ip_hint: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
    };

    const { data, error } = await supabase
      .from("readiness_leads")
      .insert(record)
      .select("id, created_at, name, contact, segment, score, tags, result, id_ref, checklist_url, ticket_code, checklist_delivery_status")
      .single();

    if (!error) {
      return NextResponse.json({ ok: true, mode: "supabase", lead: data, result, nurture: buildNurture(result) });
    }

    if (error.code === "23505" && attempt < maxAttempts) {
      continue;
    }

    console.error("Supabase insert error", { code: error.code, message: error.message, details: error.details });
    return NextResponse.json({ ok: false, error: "SUPABASE_INSERT_FAILED", message: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: false, error: "TICKET_CODE_GENERATION_FAILED", message: "สร้าง ticket code ไม่สำเร็จ โปรดลองใหม่" }, { status: 500 });
}

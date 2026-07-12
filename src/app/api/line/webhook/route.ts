import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { checklists, ChecklistId, checklistUrl, normalizeChecklistId } from "@/lib/checklists";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { normalizeTicketCode } from "@/lib/tickets";

type LineEvent = {
  type: string;
  replyToken?: string;
  source?: { userId?: string };
  message?: { type?: string; text?: string };
  postback?: { data?: string };
  referral?: { ref?: string };
  follow?: { ref?: string };
};

function verifySignature(rawBody: string, signature: string | null) {
  const secret = process.env.LINE_CHANNEL_SECRET;
  if (!secret || !signature) return false;
  const digest = crypto.createHmac("sha256", secret).update(rawBody).digest("base64");
  const expected = Buffer.from(digest);
  const received = Buffer.from(signature);
  if (expected.length !== received.length) return false;
  return crypto.timingSafeEqual(expected, received);
}

type TicketLead = {
  id: string;
  name: string;
  ticket_code: string;
  id_ref: ChecklistId;
  checklist_url?: string;
};

function extractTicketCode(event: LineEvent) {
  const text = event.message?.type === "text" ? event.message.text || "" : "";
  const postback = event.postback?.data || "";
  return normalizeTicketCode(text) || normalizeTicketCode(postback);
}

function extractChecklistId(event: LineEvent): ChecklistId | null {
  const postback = event.postback?.data || "";
  const postbackMatch = postback.match(/(?:id_ref|checklist)=([^&]+)/i);
  const text = event.message?.type === "text" ? event.message.text || "" : "";
  const textMatch = text.match(/(?:id_ref|checklist)[:\s_-]*([a-zA-Z0-9_-]+)/i);
  return normalizeChecklistId(postbackMatch?.[1])
    || normalizeChecklistId(textMatch?.[1])
    || null;
}

async function findLeadByTicket(ticketCode: string, lineUserId: string | undefined): Promise<TicketLead | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("readiness_leads")
    .select("id, name, ticket_code, id_ref, checklist_url")
    .eq("ticket_code", ticketCode)
    .maybeSingle();

  if (error) {
    console.error("Ticket lookup failed", { code: error.code, message: error.message });
    return null;
  }
  if (!data?.id_ref || !normalizeChecklistId(data.id_ref)) return null;

  await supabase
    .from("readiness_leads")
    .update({
      line_user_id: lineUserId,
      line_last_event_at: new Date().toISOString(),
      checklist_delivered_at: new Date().toISOString(),
      checklist_delivery_status: "sent_by_ticket",
    })
    .eq("id", data.id);

  return data as TicketLead;
}

function checklistMessage(id: ChecklistId, baseUrl: string | undefined, lead?: Pick<TicketLead, "name" | "ticket_code" | "checklist_url">) {
  const checklist = checklists[id];
  const url = lead?.checklist_url || checklistUrl(baseUrl, id);
  const greeting = lead ? `คุณ${lead.name} Ticket: ${lead.ticket_code}\n` : "";
  return [
    { type: "text", text: `${greeting}${checklist.title}\n${checklist.description}\n\nดาวน์โหลด PDF: ${url}\n\nข้อมูลนี้เพื่อการศึกษา ไม่ใช่การวินิจฉัยหรือรักษา` },
  ];
}

function menuMessage() {
  return [{ type: "text", text: "สวัสดีค่ะ ขอบคุณที่เพิ่ม BabyAndMom OA\n\nกรุณาพิมพ์ Ticket Code ที่ได้รับหลังกรอกฟอร์ม เช่น BAM-ABC-123\n\nระบบจะตรวจ ticket แล้วส่ง PDF checklist ที่ตรงกับประเภทของคุณให้อัตโนมัติ" }];
}

function ticketNotFoundMessage(ticketCode: string) {
  return [{ type: "text", text: `ยังไม่พบ Ticket Code: ${ticketCode}\n\nกรุณาตรวจตัวอักษร/ตัวเลขอีกครั้ง หรือกลับไปกรอกฟอร์มเพื่อรับ ticket ใหม่` }];
}

async function reply(replyToken: string | undefined, messages: unknown[]) {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  if (!token || !replyToken) return;
  const response = await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ replyToken, messages }),
  });
  if (!response.ok) {
    console.error("LINE reply failed", response.status, await response.text());
  }
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-line-signature") || request.headers.get("X-Line-Signature");
  if (!verifySignature(rawBody, signature)) {
    return NextResponse.json({ ok: false, error: "INVALID_LINE_SIGNATURE" }, { status: 401 });
  }

  const body = JSON.parse(rawBody) as { events?: LineEvent[] };
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || request.headers.get("origin") || undefined;

  await Promise.all((body.events || []).map(async (event) => {
    if (!event.replyToken) return;

    const ticketCode = extractTicketCode(event);
    if (ticketCode) {
      const lead = await findLeadByTicket(ticketCode, event.source?.userId);
      if (lead) {
        await reply(event.replyToken, checklistMessage(lead.id_ref, baseUrl, lead));
      } else {
        await reply(event.replyToken, ticketNotFoundMessage(ticketCode));
      }
      return;
    }

    const id = extractChecklistId(event);
    if (id) {
      await reply(event.replyToken, checklistMessage(id, baseUrl));
      return;
    }
    if (event.type === "follow" || event.type === "message") {
      await reply(event.replyToken, menuMessage());
    }
  }));

  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({ ok: true, endpoint: "LINE webhook", requiresSignature: true });
}

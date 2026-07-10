import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { checklists, ChecklistId, checklistUrl, normalizeChecklistId } from "@/lib/checklists";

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

function extractChecklistId(event: LineEvent): ChecklistId | null {
  const postback = event.postback?.data || "";
  const postbackMatch = postback.match(/(?:id_ref|checklist)=([^&]+)/i);
  const text = event.message?.type === "text" ? event.message.text || "" : "";
  const textMatch = text.match(/(?:id_ref|checklist|BAM)[:\s_-]*([a-zA-Z0-9_-]+)/i);
  return normalizeChecklistId(event.referral?.ref)
    || normalizeChecklistId(event.follow?.ref)
    || normalizeChecklistId(postbackMatch?.[1])
    || normalizeChecklistId(textMatch?.[1])
    || null;
}

function checklistMessage(id: ChecklistId, baseUrl: string | undefined) {
  const checklist = checklists[id];
  const url = checklistUrl(baseUrl, id);
  return [
    { type: "text", text: `${checklist.title}\n${checklist.description}\n\nดาวน์โหลด PDF: ${url}\n\nข้อมูลนี้เพื่อการศึกษา ไม่ใช่การวินิจฉัยหรือรักษา` },
  ];
}

function menuMessage(baseUrl: string | undefined) {
  const lines = Object.values(checklists).map((item) => `• ${item.title}: ${checklistUrl(baseUrl, item.id)}`);
  return [{ type: "text", text: `สวัสดีค่ะ ขอบคุณที่เพิ่ม BabyAndMom OA\n\nเลือก checklist ที่ต้องการจากลิงก์ด้านล่าง หรือพิมพ์ id_ref เช่น pregnancy / infertility\n\n${lines.join("\n")}` }];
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
    const id = extractChecklistId(event);
    if (id) {
      await reply(event.replyToken, checklistMessage(id, baseUrl));
      return;
    }
    if (event.type === "follow" || event.type === "message") {
      await reply(event.replyToken, menuMessage(baseUrl));
    }
  }));

  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({ ok: true, endpoint: "LINE webhook", requiresSignature: true });
}

import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ ok: true, service: "babyandmom-readiness-app", time: new Date().toISOString() });
}

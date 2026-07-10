import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabaseAdmin";

export function GET() {
  return NextResponse.json({
    ok: true,
    service: "babyandmom-readiness-app",
    supabaseConfigured: isSupabaseConfigured(),
    time: new Date().toISOString(),
  });
}

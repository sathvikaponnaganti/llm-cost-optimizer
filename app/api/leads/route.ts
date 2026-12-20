import { NextResponse } from "next/server";
import { sendReportEmail } from "@/lib/email";
import { checkLeadLimits } from "@/lib/lead-limit";
import { leadSchema } from "@/lib/lead-schema";
import { createRedisStore } from "@/lib/redis-store";
import { insertLead } from "@/lib/supabase";

const FAILED = "Could not save your email right now. Your report link above still works.";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "Invalid request." }, { status: 400 });
  }
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, reason: "Please enter a valid email address." }, { status: 400 });
  }
  const lead = parsed.data;

  // Limits are checked before anything is stored or sent. If the counter is down, refuse.
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const limit = await checkLeadLimits(createRedisStore(), ip);
    if (!limit.allowed) {
      return NextResponse.json({ ok: false, reason: limit.reason }, { status: 429 });
    }
  } catch (error) {
    console.error("lead limit check failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false, reason: FAILED });
  }

  try {
    await insertLead({
      report_id: lead.reportId,
      email: lead.email,
      company: lead.company ?? null,
      role: lead.role ?? null,
      spend_band: lead.spendBand ?? null,
      wants_call: lead.wantsCall ?? false,
    });
  } catch (error) {
    console.error("lead save failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false, reason: FAILED });
  }

  // The lead is already stored; a failed email must not undo that.
  const emailSent = await sendReportEmail(lead.email, lead.reportId);
  return NextResponse.json({ ok: true, emailSent });
}
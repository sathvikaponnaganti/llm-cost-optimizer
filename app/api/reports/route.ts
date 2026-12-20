import { NextResponse } from "next/server";
import { createReportId } from "@/lib/report-id";
import { saveRequestSchema, toFormLines } from "@/lib/report-schema";
import { checkSaveLimits } from "@/lib/save-limit";
import { createRedisStore } from "@/lib/redis-store";
import { insertReport } from "@/lib/supabase";
import { analyzeWorkload } from "@/lib/workload";

const FAILED = "Could not save the report right now. Your results are still on this page.";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, reason: "Invalid request." }, { status: 400 });
  }
  const parsed = saveRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, reason: "That report could not be read." }, { status: 400 });
  }

  // Check limits before writing anything. If the counter is down, refuse (fail closed).
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const limit = await checkSaveLimits(createRedisStore(), ip);
    if (!limit.allowed) {
      return NextResponse.json({ ok: false, reason: limit.reason }, { status: 429 });
    }
  } catch (error) {
    console.error("save limit check failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false, reason: FAILED });
  }

  // The server recalculates everything; numbers sent by the browser are never trusted.
  const result = analyzeWorkload(toFormLines(parsed.data.lines));
  if (!result.ok) {
    return NextResponse.json({ ok: false, reason: "Choose a current model for every line first." }, { status: 400 });
  }

  const id = createReportId();
  try {
    await insertReport({
      id,
      lines: parsed.data.lines,
      current_cost: Math.round(result.currentCost * 100) / 100,
      optimised_cost: Math.round(result.optimisedCost * 100) / 100,
      monthly_savings: Math.round(result.monthlySavings * 100) / 100,
    });
  } catch (error) {
    console.error("save failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false, reason: FAILED });
  }
  return NextResponse.json({ ok: true, id });
}
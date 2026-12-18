import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";
import { buildSystemPrompt } from "@/lib/intake-prompt";
import { parseIntake } from "@/lib/intake-schema";
import { checkLimits } from "@/lib/limits";
import { createRedisStore } from "@/lib/redis-store";

const MAX_CHARS = 1500;
const FALLBACK = "AI intake is unavailable right now. Please fill in the form manually.";

export async function POST(request: Request) {
  let description = "";
  try {
    const body = (await request.json()) as { description?: unknown };
    description = typeof body.description === "string" ? body.description.trim() : "";
  } catch {
    return NextResponse.json({ ok: false, reason: "Invalid request." }, { status: 400 });
  }
  if (description.length === 0) {
    return NextResponse.json({ ok: false, reason: "Please describe your workload." }, { status: 400 });
  }
  if (description.length > MAX_CHARS) {
    return NextResponse.json(
      { ok: false, reason: `Please keep it under ${MAX_CHARS} characters.` },
      { status: 413 },
    );
  }

  // Rate limit and daily cap are checked BEFORE any money is spent.
  // If the counter service fails, we refuse to call the AI (fail closed).
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const limit = await checkLimits(createRedisStore(), ip);
    if (!limit.allowed) {
      return NextResponse.json({ ok: false, reason: limit.reason }, { status: 429 });
    }
  } catch (error) {
    console.error("limit check failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false, reason: FALLBACK });
  }

  try {
    const raw = await callGemini(buildSystemPrompt(), description);
    return NextResponse.json(parseIntake(raw));
  } catch (error) {
    console.error("intake failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false, reason: FALLBACK });
  }
}
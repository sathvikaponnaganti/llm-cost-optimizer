import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";
import { buildSystemPrompt } from "@/lib/intake-prompt";
import { parseIntake } from "@/lib/intake-schema";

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

  try {
    const raw = await callGemini(buildSystemPrompt(), description);
    return NextResponse.json(parseIntake(raw));
    } catch (error) {
    // Timeout, missing key, API error: the manual form still works.
    console.error("intake failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ ok: false, reason: FALLBACK });
  }
}
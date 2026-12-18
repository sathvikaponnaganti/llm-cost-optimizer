import { z } from "zod";
import { MODELS } from "./models";

export const TASK_TYPES = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;

const lineSchema = z.object({
  label: z.string().min(1).max(80),
  modelId: z.string().nullable(), // null when the user's model is unknown
  requestsPerMonth: z.number().int().min(0).max(1_000_000_000),
  inputTokens: z.number().int().min(0).max(1_000_000),
  outputTokens: z.number().int().min(0).max(1_000_000),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(["frontier", "good_enough", "cheapest"]),
  cachedPercent: z.number().min(0).max(100),
  batchPercent: z.number().min(0).max(100),
  inferred: z.array(z.string().max(40)).max(10), // fields the AI guessed
});

export const intakeSchema = z.object({
  lines: z.array(lineSchema).min(1).max(5),
});

export type IntakeLine = z.infer<typeof lineSchema>;
export type IntakeResult =
  | { ok: true; lines: IntakeLine[] }
  | { ok: false; reason: string };

function stripFences(text: string): string {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

// Never trust the AI's output: parse it, validate it, and fall back if it fails.
export function parseIntake(raw: string): IntakeResult {
  let json: unknown;
  try {
    json = JSON.parse(stripFences(raw));
  } catch {
    return { ok: false, reason: "The AI reply was not valid JSON." };
  }
  const parsed = intakeSchema.safeParse(json);
  if (!parsed.success) {
    return { ok: false, reason: "The AI reply did not match the expected format." };
  }
  const known = new Set(MODELS.map((m) => m.id));
    const lines = parsed.data.lines.map((line) => {
    const inferred = [...new Set(line.inferred)].filter(
      (f) => f !== "inferred" && f !== "label",
    );
    if (line.modelId !== null && !known.has(line.modelId)) {
      return { ...line, modelId: null, inferred: [...new Set([...inferred, "modelId"])] };
    }
    return { ...line, inferred };
  });
  return { ok: true, lines };
}
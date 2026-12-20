import { z } from "zod";
import { TASK_TYPES } from "./intake-schema";
import type { FormLine } from "./workload";

// Allow-list: only these fields can ever be stored in a public report.
// Anything else (labels, emails, company names) is dropped by parsing.
export const publicLineSchema = z.object({
  modelId: z.string().min(1).max(60),
  requestsPerMonth: z.number().int().min(0).max(1_000_000_000),
  inputTokens: z.number().int().min(0).max(1_000_000),
  outputTokens: z.number().int().min(0).max(1_000_000),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(["frontier", "good_enough", "cheapest"]),
  cachedPercent: z.number().min(0).max(100),
  batchPercent: z.number().min(0).max(100),
});

export const publicLinesSchema = z.array(publicLineSchema).min(1).max(5);
export const saveRequestSchema = z.object({ lines: publicLinesSchema });
export type PublicLine = z.infer<typeof publicLineSchema>;

export function toFormLines(lines: PublicLine[]): FormLine[] {
  return lines.map((l, i) => ({
    ...l,
    id: `line-${i + 1}`,
    label: `Workload ${i + 1}`,
    inferred: [],
  }));
}
import { MODELS } from "./models";
import { analyzeLine, type Analysis } from "./analyze";
import type { Quality } from "./recommend";
import type { IntakeLine } from "./intake-schema";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type FormLine = {
  id: string;
  label: string;
  modelId: string; // empty string means the user has not chosen a model yet
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  quality: Quality;
  cachedPercent: number;
  batchPercent: number;
  inferred: string[]; // fields the AI guessed
};

export type WorkloadResult =
  | { ok: false; missingModel: string[] }
  | {
      ok: true;
      lines: { line: FormLine; analysis: Analysis }[];
      currentCost: number;
      optimisedCost: number;
      monthlySavings: number;
    };

const clampPercent = (n: number) => Math.min(100, Math.max(0, n));

export function fromIntake(line: IntakeLine, id: string): FormLine {
  return {
    id,
    label: line.label,
    modelId: line.modelId ?? "",
    requestsPerMonth: line.requestsPerMonth,
    inputTokens: line.inputTokens,
    outputTokens: line.outputTokens,
    taskType: line.taskType,
    quality: line.quality,
    cachedPercent: line.cachedPercent,
    batchPercent: line.batchPercent,
    inferred: line.inferred,
  };
}

export function analyzeWorkload(lines: FormLine[]): WorkloadResult {
  const known = new Set(MODELS.map((m) => m.id));
  const missing = lines
    .filter((l) => !known.has(l.modelId))
    .map((l) => l.label || "Untitled line");
  if (missing.length > 0) return { ok: false, missingModel: missing };

  const results = lines.map((line) => ({
    line,
    analysis: analyzeLine(
      {
        requestsPerMonth: line.requestsPerMonth,
        inputTokens: line.inputTokens,
        outputTokens: line.outputTokens,
        cachedPrefixShare: clampPercent(line.cachedPercent) / 100,
        batchShare: clampPercent(line.batchPercent) / 100,
      },
      line.modelId,
      line.quality,
    ),
  }));

  const currentCost = results.reduce((sum, r) => sum + r.analysis.currentCost, 0);
  const optimisedCost = results.reduce((sum, r) => sum + r.analysis.optimisedCost, 0);
  return {
    ok: true,
    lines: results,
    currentCost,
    optimisedCost,
    monthlySavings: Math.max(0, currentCost - optimisedCost),
  };
}
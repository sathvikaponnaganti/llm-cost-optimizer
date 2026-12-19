import { MODELS } from "./models";
import { analyzeLine, type Analysis } from "./analyze";
import { leverBreakdown, type Breakdown, type LeverName } from "./breakdown";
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

export type LineResult = { line: FormLine; analysis: Analysis; breakdown: Breakdown };
export type LeverTotal = { lever: LeverName; label: string; savings: number };

export type WorkloadResult =
  | { ok: false; missingModel: string[] }
  | {
      ok: true;
      lines: LineResult[];
      currentCost: number;
      optimisedCost: number;
      monthlySavings: number;
      levers: LeverTotal[];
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

  const results: LineResult[] = lines.map((line) => {
    const leverLine = {
      requestsPerMonth: line.requestsPerMonth,
      inputTokens: line.inputTokens,
      outputTokens: line.outputTokens,
      cachedPrefixShare: clampPercent(line.cachedPercent) / 100,
      batchShare: clampPercent(line.batchPercent) / 100,
    };
    return {
      line,
      analysis: analyzeLine(leverLine, line.modelId, line.quality),
      breakdown: leverBreakdown(leverLine, line.modelId, line.quality, line.taskType),
    };
  });

  const currentCost = results.reduce((sum, r) => sum + r.breakdown.currentCost, 0);
  const optimisedCost = results.reduce((sum, r) => sum + r.breakdown.finalCost, 0);

  const first = results[0].breakdown.steps;
  const levers: LeverTotal[] = first.map((step, i) => ({
    lever: step.lever,
    label: step.label,
    savings: results.reduce((sum, r) => sum + r.breakdown.steps[i].savings, 0),
  }));

  return {
    ok: true,
    lines: results,
    currentCost,
    optimisedCost,
    monthlySavings: Math.max(0, currentCost - optimisedCost),
    levers,
  };
}
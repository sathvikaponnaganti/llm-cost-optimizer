import { MODELS, getModel, type ModelInfo } from "./models";
import { monthlyCostWithLevers, type LeverLine } from "./levers";
import { topOptions, type Quality } from "./recommend";
import type { TaskType } from "./workload";

// ASSUMPTIONS (not measured): the share of requests that are "easy" enough for
// a small model, by task type. Higher for classification, lower for code/agents.
export const ROUTING_SHARE: Record<TaskType, number> = {
  chat: 0.3,
  classification: 0.6,
  summarisation: 0.4,
  code: 0.1,
  rag: 0.3,
  agentic: 0.1,
};

// ASSUMPTION from the brief: Meterline gives a flat 20% off list price.
export const MELTERLINE_DISCOUNT = 0.2;

export type LeverName = "downgrade" | "caching" | "batch" | "routing" | "committed";
export type LeverStep = { lever: LeverName; label: string; savings: number };
export type Breakdown = {
  currentCost: number;
  finalCost: number;
  steps: LeverStep[];
  model: ModelInfo;
  switching: boolean;
};

// Order: downgrade, caching, batch, routing, committed discount.
// Each step is priced on the model left after the previous step, so
// caching a model you have just replaced is never counted.
export function leverBreakdown(
  line: LeverLine,
  currentModelId: string,
  quality: Quality,
  taskType: TaskType,
): Breakdown {
  const current = getModel(currentModelId);
  const plain: LeverLine = { ...line, cachedPrefixShare: 0, batchShare: 0 };
  const currentCost = monthlyCostWithLevers(plain, current);

  const best = topOptions(line, quality)[0];
  const stayCost = monthlyCostWithLevers(line, current);
  const switching = best !== undefined && best.monthlyCost < stayCost;
  const target = switching ? best.model : current;

  const afterDowngrade = monthlyCostWithLevers(plain, target);
  const afterCaching = monthlyCostWithLevers({ ...line, batchShare: 0 }, target);
  const afterBatch = monthlyCostWithLevers(line, target);

  // Routing: not used when the user must stay on a frontier model.
  let afterRouting = afterBatch;
  if (quality !== "frontier") {
    const smallModels = MODELS.filter((m) => m.tier === "small");
    const small = smallModels
      .map((m) => ({ m, cost: monthlyCostWithLevers(line, m) }))
      .sort((a, b) => a.cost - b.cost)[0];
    if (small && small.cost < afterBatch) {
      const share = ROUTING_SHARE[taskType];
      afterRouting = afterBatch * (1 - share) + small.cost * share;
    }
  }

  const finalCost = afterRouting * (1 - MELTERLINE_DISCOUNT);
  return {
    currentCost,
    finalCost,
    model: target,
    switching,
    steps: [
      { lever: "downgrade", label: "Model downgrade", savings: currentCost - afterDowngrade },
      { lever: "caching", label: "Prompt caching", savings: afterDowngrade - afterCaching },
      { lever: "batch", label: "Batch pricing", savings: afterCaching - afterBatch },
      { lever: "routing", label: "Routing easy requests", savings: afterBatch - afterRouting },
      { lever: "committed", label: "Meterline committed capacity", savings: afterRouting - finalCost },
    ],
  };
}
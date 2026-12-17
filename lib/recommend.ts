import { MODELS, type ModelInfo, type Tier } from "./models";
import { monthlyCostWithLevers, type LeverLine } from "./levers";

export type Quality = "frontier" | "good_enough" | "cheapest";

// Which model tiers are acceptable for each quality requirement.
// Assumption: task-type specific tiers (MODEL_TIERS.md) come later.
const ALLOWED_TIERS: Record<Quality, Tier[]> = {
  frontier: ["flagship"],
  good_enough: ["flagship", "mid"],
  cheapest: ["flagship", "mid", "small"],
};

export type Option = { model: ModelInfo; monthlyCost: number };

export function topOptions(line: LeverLine, quality: Quality, limit = 3): Option[] {
  const allowed = ALLOWED_TIERS[quality];
  return MODELS.filter((m) => allowed.includes(m.tier))
    .map((model) => ({ model, monthlyCost: monthlyCostWithLevers(line, model) }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, limit);
}
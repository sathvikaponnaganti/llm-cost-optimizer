import { MODELS, type ModelInfo, type QualityTier } from "./models";
import { monthlyCostWithLevers, type LeverLine } from "./levers";

export type Quality = "frontier" | "good_enough" | "cheapest";

// Which quality tiers are acceptable for each quality requirement.
// Assumption: placements per model are listed in MODEL_TIERS.md.
const ALLOWED_TIERS: Record<Quality, QualityTier[]> = {
  frontier: [1],
  good_enough: [1, 2],
  cheapest: [1, 2, 3],
};

export type Option = { model: ModelInfo; monthlyCost: number };

export function topOptions(line: LeverLine, quality: Quality, limit = 3): Option[] {
  const allowed = ALLOWED_TIERS[quality];
  return MODELS.filter((m) => allowed.includes(m.qualityTier))
    .map((model) => ({ model, monthlyCost: monthlyCostWithLevers(line, model) }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, limit);
}
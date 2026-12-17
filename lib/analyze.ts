import { getModel, type ModelInfo } from "./models";
import { monthlyCostWithLevers, type LeverLine } from "./levers";
import { topOptions, type Option, type Quality } from "./recommend";

export type Analysis = {
  currentCost: number;
  optimisedCost: number;
  monthlySavings: number;
  options: Option[];
  recommendation: { model: ModelInfo; switching: boolean };
};

// Staying on the current model (with caching and batch) is always an option,
// so the optimised cost can never be higher than the current cost.
export function analyzeLine(
  line: LeverLine,
  currentModelId: string,
  quality: Quality,
): Analysis {
  const current = getModel(currentModelId);
  const currentCost = monthlyCostWithLevers(
    { ...line, cachedPrefixShare: 0, batchShare: 0 },
    current,
  );
  const stayCost = monthlyCostWithLevers(line, current);
  const options = topOptions(line, quality);
  const best = options[0];
  const switching = best !== undefined && best.monthlyCost < stayCost;
  const optimisedCost = switching ? best.monthlyCost : stayCost;

  return {
    currentCost,
    optimisedCost,
    monthlySavings: Math.max(0, currentCost - optimisedCost),
    options,
    recommendation: { model: switching ? best.model : current, switching },
  };
}
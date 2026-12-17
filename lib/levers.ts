import type { ModelInfo } from "./models";
import type { WorkloadLine } from "./types";

export type LeverLine = WorkloadLine & {
  cachedPrefixShare: number; // 0 to 1: share of input that is a repeated prefix
  batchShare: number; // 0 to 1: share of requests that can wait 24 hours
};

const MILLION = 1_000_000;

// Order matters: 1) caching reduces the input price, 2) batch is then applied
// to what is left. Assumption for now: cache write fees are ignored.
export function monthlyCostWithLevers(line: LeverLine, model: ModelInfo): number {
  const totalInput = line.requestsPerMonth * line.inputTokens;
  const cachedInput = totalInput * line.cachedPrefixShare;
  const freshInput = totalInput - cachedInput;
  const output = line.requestsPerMonth * line.outputTokens;

  const normalCost =
    (freshInput / MILLION) * model.inputPerMillion +
    (cachedInput / MILLION) * model.cacheReadPerMillion +
    (output / MILLION) * model.outputPerMillion;

  const batchFactor = 1 - line.batchShare * (1 - model.batchMultiplier);
  return normalCost * batchFactor;
}
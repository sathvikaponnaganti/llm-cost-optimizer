import type { ModelPrice, WorkloadLine } from "./types";

const MILLION = 1_000_000;

export function monthlyCost(line: WorkloadLine, price: ModelPrice): number {
  const inputCost =
    ((line.requestsPerMonth * line.inputTokens) / MILLION) * price.inputPerMillion;
  const outputCost =
    ((line.requestsPerMonth * line.outputTokens) / MILLION) * price.outputPerMillion;
  return inputCost + outputCost;
}
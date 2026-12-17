import { describe, expect, it } from "vitest";
import { analyzeLine } from "./analyze";

const line = {
  requestsPerMonth: 40000,
  inputTokens: 1000,
  outputTokens: 400,
  cachedPrefixShare: 0.7,
  batchShare: 0.03,
};

describe("analyzeLine", () => {
  it("never reports an optimised cost above the current cost", () => {
    const result = analyzeLine(line, "openai-sol", "frontier");
    expect(result.optimisedCost).toBeLessThanOrEqual(result.currentCost);
  });

  it("recommends staying and using caching when no allowed model is cheaper", () => {
    const result = analyzeLine(line, "openai-sol", "frontier");
    expect(result.recommendation.switching).toBe(false);
    expect(result.optimisedCost).toBeCloseTo(184, 0);
    expect(result.monthlySavings).toBeGreaterThan(50);
  });

  it("recommends switching when a cheaper allowed model exists", () => {
    const noLevers = { ...line, cachedPrefixShare: 0, batchShare: 0 };
    const result = analyzeLine(noLevers, "openai-astra", "cheapest");
    expect(result.recommendation.switching).toBe(true);
    expect(result.optimisedCost).toBeLessThan(result.currentCost);
  });
});
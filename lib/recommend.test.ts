import { describe, expect, it } from "vitest";
import { monthlyCostWithLevers } from "./levers";
import { MODELS } from "./models";
import { topOptions } from "./recommend";

const line = {
  requestsPerMonth: 1000,
  inputTokens: 1000,
  outputTokens: 500,
  cachedPrefixShare: 0,
  batchShare: 0,
};

describe("topOptions", () => {
  it("never recommends a model below the quality requirement", () => {
    expect(topOptions(line, "frontier").every((o) => o.model.qualityTier === 1)).toBe(true);
    expect(topOptions(line, "good_enough").every((o) => o.model.qualityTier <= 2)).toBe(true);
  });

  it("returns at most 3 options, cheapest first", () => {
    const options = topOptions(line, "cheapest");
    expect(options.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < options.length; i++) {
      expect(options[i].monthlyCost).toBeGreaterThanOrEqual(options[i - 1].monthlyCost);
    }
  });

  it("offers the cheapest model overall when the user only wants the cheapest that works", () => {
    const cheapest = Math.min(...MODELS.map((m) => monthlyCostWithLevers(line, m)));
    expect(topOptions(line, "cheapest")[0].monthlyCost).toBeCloseTo(cheapest);
  });
});
import { describe, expect, it } from "vitest";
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
    const options = topOptions(line, "frontier");
    expect(options.every((o) => o.model.tier === "flagship")).toBe(true);
  });

  it("returns at most 3 options, cheapest first", () => {
    const options = topOptions(line, "cheapest");
    expect(options.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < options.length; i++) {
      expect(options[i].monthlyCost).toBeGreaterThanOrEqual(options[i - 1].monthlyCost);
    }
  });

  it("can pick a small model when the user only wants the cheapest that works", () => {
    expect(topOptions(line, "cheapest")[0].model.tier).toBe("small");
  });
});
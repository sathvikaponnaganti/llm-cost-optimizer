import { describe, expect, it } from "vitest";
import { monthlyCostWithLevers } from "./levers";
import { getModel } from "./models";

const sol = getModel("openai-sol"); // $2 input, $10 output, $0.10 cached, batch 50%
const base = {
  requestsPerMonth: 1000,
  inputTokens: 1000,
  outputTokens: 500,
  cachedPrefixShare: 0,
  batchShare: 0,
};

describe("monthlyCostWithLevers", () => {
  it("equals the plain cost when no lever is used", () => {
    expect(monthlyCostWithLevers(base, sol)).toBeCloseTo(7);
  });

  it("charges the cheaper cache price for the cached share of input", () => {
    const cost = monthlyCostWithLevers({ ...base, cachedPrefixShare: 0.5 }, sol);
    expect(cost).toBeCloseTo(6.05);
  });

  it("applies the batch discount to the share of requests that can wait", () => {
    const cost = monthlyCostWithLevers({ ...base, batchShare: 1 }, sol);
    expect(cost).toBeCloseTo(3.5);
  });

  it("does not double count: combined savings are less than the sum of each", () => {
    const none = monthlyCostWithLevers(base, sol);
    const cacheSaving = none - monthlyCostWithLevers({ ...base, cachedPrefixShare: 0.5 }, sol);
    const batchSaving = none - monthlyCostWithLevers({ ...base, batchShare: 1 }, sol);
    const both = monthlyCostWithLevers({ ...base, cachedPrefixShare: 0.5, batchShare: 1 }, sol);
    expect(none - both).toBeLessThan(cacheSaving + batchSaving);
    expect(both).toBeCloseTo(3.025);
  });
});
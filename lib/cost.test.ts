import { describe, expect, it } from "vitest";
import { monthlyCost } from "./cost";

describe("monthlyCost", () => {
  it("adds input cost and output cost", () => {
    const line = { requestsPerMonth: 1000, inputTokens: 1000, outputTokens: 500 };
    const price = { inputPerMillion: 2, outputPerMillion: 10 };
    // input: 1,000,000 tokens x $2 per 1M = $2
    // output: 500,000 tokens x $10 per 1M = $5
    expect(monthlyCost(line, price)).toBeCloseTo(7);
  });

  it("costs nothing when there are no requests", () => {
    const line = { requestsPerMonth: 0, inputTokens: 1000, outputTokens: 500 };
    const price = { inputPerMillion: 2, outputPerMillion: 10 };
    expect(monthlyCost(line, price)).toBe(0);
  });
});
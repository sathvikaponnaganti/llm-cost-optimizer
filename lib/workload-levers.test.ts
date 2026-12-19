import { describe, expect, it } from "vitest";
import { analyzeWorkload, type FormLine } from "./workload";

const base: FormLine = {
  id: "a",
  label: "Support bot",
  modelId: "openai-astra",
  requestsPerMonth: 40000,
  inputTokens: 2000,
  outputTokens: 400,
  taskType: "chat",
  quality: "good_enough",
  cachedPercent: 60,
  batchPercent: 20,
  inferred: [],
};

describe("analyzeWorkload levers", () => {
  it("lever totals add up to current cost minus optimised cost", () => {
    const result = analyzeWorkload([base, { ...base, id: "b", label: "Tagger", taskType: "classification" }]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      const total = result.levers.reduce((sum, l) => sum + l.savings, 0);
      expect(total).toBeCloseTo(result.currentCost - result.optimisedCost);
      expect(result.levers).toHaveLength(5);
    }
  });
});
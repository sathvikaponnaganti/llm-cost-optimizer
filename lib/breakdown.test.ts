import { describe, expect, it } from "vitest";
import { leverBreakdown } from "./breakdown";
import { monthlyCostWithLevers } from "./levers";
import { MODELS, getModel } from "./models";

const line = {
  requestsPerMonth: 40000,
  inputTokens: 2000,
  outputTokens: 400,
  cachedPrefixShare: 0.6,
  batchShare: 0.2,
};
const sum = (b: ReturnType<typeof leverBreakdown>, ...names: string[]) =>
  b.steps.filter((s) => names.includes(s.lever)).reduce((t, s) => t + s.savings, 0);

describe("leverBreakdown", () => {
  it("steps add up exactly to current cost minus final cost", () => {
    const b = leverBreakdown(line, "openai-astra", "good_enough", "chat");
    const total = b.steps.reduce((t, s) => t + s.savings, 0);
    expect(total).toBeCloseTo(b.currentCost - b.finalCost);
  });

  it("does not count caching savings on a model that was replaced", () => {
    const b = leverBreakdown(line, "openai-astra", "good_enough", "chat");
    expect(b.switching).toBe(true);
    const cachingOnAstra =
      monthlyCostWithLevers({ ...line, cachedPrefixShare: 0, batchShare: 0 }, getModel("openai-astra")) -
      monthlyCostWithLevers({ ...line, batchShare: 0 }, getModel("openai-astra"));
    const cachingStep = b.steps.find((s) => s.lever === "caching")!.savings;
    expect(cachingStep).toBeLessThan(cachingOnAstra);
  });

  it("does no routing when the user must stay on a frontier model", () => {
    const b = leverBreakdown(line, "openai-astra", "frontier", "chat");
    expect(b.steps.find((s) => s.lever === "routing")!.savings).toBe(0);
  });

  it("takes exactly 20% off whatever cost is left for the committed discount", () => {
    const b = leverBreakdown(line, "openai-sol", "good_enough", "classification");
    const beforeDiscount = b.currentCost - sum(b, "downgrade", "caching", "batch", "routing");
    const committed = b.steps.find((s) => s.lever === "committed")!.savings;
    expect(committed).toBeCloseTo(beforeDiscount * 0.2);
  });

  it("finds no downgrade or routing savings when already on the cheapest model", () => {
    const cheapest = [...MODELS].sort(
      (a, b) => monthlyCostWithLevers(line, a) - monthlyCostWithLevers(line, b),
    )[0];
    const b = leverBreakdown(line, cheapest.id, "cheapest", "chat");
    expect(b.steps.find((s) => s.lever === "downgrade")!.savings).toBe(0);
    expect(b.steps.find((s) => s.lever === "routing")!.savings).toBe(0);
  });
});
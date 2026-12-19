import { describe, expect, it } from "vitest";
import { analyzeWorkload, fromIntake, type FormLine } from "./workload";

const bot: FormLine = {
  id: "a",
  label: "Support bot",
  modelId: "openai-sol",
  requestsPerMonth: 40000,
  inputTokens: 1000,
  outputTokens: 400,
  taskType: "chat",
  quality: "frontier",
  cachedPercent: 70,
  batchPercent: 3,
  inferred: [],
};
const tagger: FormLine = {
  ...bot,
  id: "b",
  label: "Ticket tagger",
  modelId: "openai-astra",
  requestsPerMonth: 100000,
  inputTokens: 500,
  outputTokens: 50,
  taskType: "classification",
  quality: "cheapest",
  cachedPercent: 0,
  batchPercent: 100,
};

describe("analyzeWorkload", () => {
  it("adds up the cost of every line and never exceeds the current cost", () => {
    const result = analyzeWorkload([bot, tagger]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      const sum = result.lines.reduce((s, r) => s + r.analysis.currentCost, 0);
      expect(result.currentCost).toBeCloseTo(sum);
      expect(result.optimisedCost).toBeLessThanOrEqual(result.currentCost);
    }
  });

  it("asks for a model when a line has none", () => {
    const result = analyzeWorkload([{ ...bot, modelId: "" }]);
    expect(result).toEqual({ ok: false, missingModel: ["Support bot"] });
  });

  it("treats an unknown saved model id as missing", () => {
    expect(analyzeWorkload([{ ...bot, modelId: "gpt-9000" }]).ok).toBe(false);
  });

  it("converts an intake line and keeps the inferred list", () => {
    const line = fromIntake(
      {
        label: "Tagger",
        modelId: null,
        requestsPerMonth: 1,
        inputTokens: 1,
        outputTokens: 1,
        taskType: "chat",
        quality: "cheapest",
        cachedPercent: 0,
        batchPercent: 0,
        inferred: ["modelId"],
      },
      "id1",
    );
    expect(line.modelId).toBe("");
    expect(line.inferred).toEqual(["modelId"]);
  });
});
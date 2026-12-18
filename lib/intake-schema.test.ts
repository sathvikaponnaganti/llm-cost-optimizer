import { describe, expect, it } from "vitest";
import { parseIntake } from "./intake-schema";

const line = {
  label: "Support bot",
  modelId: "openai-sol",
  requestsPerMonth: 40000,
  inputTokens: 2000,
  outputTokens: 400,
  taskType: "chat",
  quality: "good_enough",
  cachedPercent: 60,
  batchPercent: 0,
  inferred: ["inputTokens"],
};
const wrap = (l: object) => JSON.stringify({ lines: [l] });

describe("parseIntake", () => {
  it("accepts a valid reply", () => {
    const result = parseIntake(wrap(line));
    expect(result.ok).toBe(true);
  });

  it("accepts JSON wrapped in a code fence", () => {
    const result = parseIntake("```json\n" + wrap(line) + "\n```");
    expect(result.ok).toBe(true);
  });

  it("rejects text that is not JSON", () => {
    const result = parseIntake("Sure! Here are your numbers...");
    expect(result.ok).toBe(false);
  });

  it("rejects out-of-range values", () => {
    const result = parseIntake(wrap({ ...line, cachedPercent: 150 }));
    expect(result.ok).toBe(false);
  });

  it("rejects a reply with no workload lines", () => {
    const result = parseIntake(JSON.stringify({ lines: [] }));
    expect(result.ok).toBe(false);
  });

  it("replaces an unknown model id with null and marks it as inferred", () => {
    const result = parseIntake(wrap({ ...line, modelId: "gpt-9000" }));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.lines[0].modelId).toBeNull();
      expect(result.lines[0].inferred).toContain("modelId");
    }
  });

  it("removes the field names 'inferred' and 'label' from the inferred list", () => {
    const result = parseIntake(wrap({ ...line, inferred: ["inputTokens", "inferred", "label"] }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.lines[0].inferred).toEqual(["inputTokens"]);
  });
});
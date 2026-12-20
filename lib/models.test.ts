import { describe, expect, it } from "vitest";
import { MODELS, getModel } from "./models";

describe("MODELS", () => {
  it("has unique ids", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("covers at least six providers", () => {
    expect(new Set(MODELS.map((m) => m.provider)).size).toBeGreaterThanOrEqual(6);
  });

  it("has a source URL, a quality tier and positive prices for every model", () => {
    for (const m of MODELS) {
      expect(m.sourceUrl.startsWith("https://")).toBe(true);
      expect([1, 2, 3]).toContain(m.qualityTier);
      expect(m.inputPerMillion).toBeGreaterThan(0);
      expect(m.outputPerMillion).toBeGreaterThan(0);
    }
  });

  it("never charges more for cached input than for normal input", () => {
    for (const m of MODELS) {
      expect(m.cacheReadPerMillion).toBeLessThanOrEqual(m.inputPerMillion);
    }
  });

  it("throws a clear error for an unknown model", () => {
    expect(() => getModel("nope")).toThrow("Unknown model");
  });
});
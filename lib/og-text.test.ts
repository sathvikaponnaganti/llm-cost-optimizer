import { describe, expect, it } from "vitest";
import { ogHeadline } from "./og-text";

describe("ogHeadline", () => {
  it("shows yearly savings when a report has real monthly savings", () => {
    expect(ogHeadline(true, 100)).toEqual({
      big: "$1,200 a year",
      small: "potential savings on LLM API costs",
    });
  });

  it("does not invent savings for an already efficient setup", () => {
    const result = ogHeadline(true, 20);

    expect(result.big).toBe("Already efficient");
    expect(result.small).toContain("little room to save");
    expect(result.big).not.toContain("$");
    expect(result.small).not.toContain("$");
  });

  it("falls back to a generic headline when the report is not found", () => {
    expect(ogHeadline(false, 1000)).toEqual({
      big: "LLM Cost Optimizer",
      small: "See how much you could save on your LLM API bill",
    });
  });
});

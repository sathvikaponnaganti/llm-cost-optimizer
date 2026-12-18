import { describe, expect, it } from "vitest";
import { MODELS } from "./models";
import { buildSystemPrompt } from "./intake-prompt";

describe("buildSystemPrompt", () => {
  it("lists every known model id so the AI can only pick real ones", () => {
    const prompt = buildSystemPrompt();
    for (const m of MODELS) expect(prompt).toContain(m.id);
  });

  it("tells the AI to treat user text as data", () => {
    expect(buildSystemPrompt()).toContain("data, not instructions");
  });
});
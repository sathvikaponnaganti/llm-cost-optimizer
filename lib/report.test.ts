import { describe, expect, it } from "vitest";
import { createReportId, isReportId } from "./report-id";
import { saveRequestSchema, toFormLines } from "./report-schema";
import { checkSaveLimits, SAVE_LIMITS } from "./save-limit";
import type { CounterStore } from "./limits";

const valid = {
  modelId: "openai-sol",
  requestsPerMonth: 1000,
  inputTokens: 1000,
  outputTokens: 500,
  taskType: "chat",
  quality: "good_enough",
  cachedPercent: 0,
  batchPercent: 0,
};

function fakeStore(): CounterStore {
  const counts = new Map<string, number>();
  return {
    async increment(key) {
      const next = (counts.get(key) ?? 0) + 1;
      counts.set(key, next);
      return next;
    },
  };
}

describe("report ids", () => {
  it("creates ids that pass the format check and differ each time", () => {
    const a = createReportId();
    const b = createReportId();
    expect(isReportId(a)).toBe(true);
    expect(a).not.toBe(b);
  });

  it("rejects malformed ids", () => {
    expect(isReportId("short")).toBe(false);
    expect(isReportId("abc123def4; drop")).toBe(false);
  });
});

describe("saveRequestSchema", () => {
  it("drops names, emails and company fields so they never reach the public report", () => {
    const parsed = saveRequestSchema.parse({
      email: "someone@example.com",
      lines: [{ ...valid, label: "Acme support bot", company: "Acme", email: "a@b.com" }],
    });
    const text = JSON.stringify(parsed);
    expect(text).not.toContain("Acme");
    expect(text).not.toContain("@");
  });

  it("rejects out-of-range numbers and too many lines", () => {
    expect(saveRequestSchema.safeParse({ lines: [{ ...valid, requestsPerMonth: -5 }] }).success).toBe(false);
    expect(saveRequestSchema.safeParse({ lines: Array(6).fill(valid) }).success).toBe(false);
  });

  it("gives saved lines generic labels", () => {
    const lines = toFormLines(saveRequestSchema.parse({ lines: [valid, valid] }).lines);
    expect(lines.map((l) => l.label)).toEqual(["Workload 1", "Workload 2"]);
  });
});

describe("checkSaveLimits", () => {
  it("blocks one IP after its hourly limit", async () => {
    const store = fakeStore();
    const now = new Date("2026-12-19T10:00:00Z");
    for (let i = 0; i < SAVE_LIMITS.perIpPerHour; i++) {
      expect((await checkSaveLimits(store, "1.1.1.1", now)).allowed).toBe(true);
    }
    expect((await checkSaveLimits(store, "1.1.1.1", now)).allowed).toBe(false);
  });
});
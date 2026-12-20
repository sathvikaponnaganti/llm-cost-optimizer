import { describe, expect, it } from "vitest";
import { reportEmailText } from "./email";
import { checkLeadLimits, LEAD_LIMITS } from "./lead-limit";
import { leadSchema } from "./lead-schema";
import type { CounterStore } from "./limits";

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

describe("leadSchema", () => {
  it("accepts a valid lead and lowercases the email", () => {
    const result = leadSchema.parse({ reportId: "abcdefghij", email: "  Person@Example.COM " });
    expect(result.email).toBe("person@example.com");
  });

  it("rejects an invalid email and a malformed report id", () => {
    expect(leadSchema.safeParse({ reportId: "abcdefghij", email: "not-an-email" }).success).toBe(false);
    expect(leadSchema.safeParse({ reportId: "x; drop", email: "a@b.com" }).success).toBe(false);
  });

  it("rejects an unknown spend band", () => {
    expect(
      leadSchema.safeParse({ reportId: "abcdefghij", email: "a@b.com", spendBand: "millions" }).success,
    ).toBe(false);
  });
});

describe("checkLeadLimits", () => {
  it("blocks one IP after its hourly limit", async () => {
    const store = fakeStore();
    const now = new Date("2026-12-20T10:00:00Z");
    for (let i = 0; i < LEAD_LIMITS.perIpPerHour; i++) {
      expect((await checkLeadLimits(store, "1.1.1.1", now)).allowed).toBe(true);
    }
    expect((await checkLeadLimits(store, "1.1.1.1", now)).allowed).toBe(false);
  });
});

describe("reportEmailText", () => {
  it("links to the public report page", () => {
    expect(reportEmailText("abcdefghij").text).toContain("/r/abcdefghij");
  });
});
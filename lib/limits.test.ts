import { describe, expect, it } from "vitest";
import { checkLimits, LIMITS, type CounterStore } from "./limits";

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

const noon = new Date("2026-12-18T12:00:00Z");

describe("checkLimits", () => {
  it("allows a request under the limits", async () => {
    const result = await checkLimits(fakeStore(), "1.1.1.1", noon);
    expect(result.allowed).toBe(true);
  });

  it("blocks one IP after its hourly limit", async () => {
    const store = fakeStore();
    for (let i = 0; i < LIMITS.perIpPerHour; i++) {
      expect((await checkLimits(store, "1.1.1.1", noon)).allowed).toBe(true);
    }
    expect((await checkLimits(store, "1.1.1.1", noon)).allowed).toBe(false);
  });

  it("does not block a different IP", async () => {
    const store = fakeStore();
    for (let i = 0; i <= LIMITS.perIpPerHour; i++) await checkLimits(store, "1.1.1.1", noon);
    expect((await checkLimits(store, "2.2.2.2", noon)).allowed).toBe(true);
  });

  it("blocks everyone once the daily cap is reached", async () => {
    const store = fakeStore();
    for (let i = 0; i < LIMITS.perDay; i++) await checkLimits(store, `ip-${i}`, noon);
    expect((await checkLimits(store, "fresh-ip", noon)).allowed).toBe(false);
  });

  it("starts a new count on a new day", async () => {
    const store = fakeStore();
    for (let i = 0; i < LIMITS.perDay; i++) await checkLimits(store, `ip-${i}`, noon);
    const nextDay = new Date("2026-12-19T12:00:00Z");
    expect((await checkLimits(store, "fresh-ip", nextDay)).allowed).toBe(true);
  });
});
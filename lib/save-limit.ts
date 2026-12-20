import type { CounterStore, LimitResult } from "./limits";

export const SAVE_LIMITS = { perIpPerHour: 20, perDay: 2000 } as const;

export async function checkSaveLimits(
  store: CounterStore,
  ip: string,
  now: Date = new Date(),
): Promise<LimitResult> {
  const iso = now.toISOString();
  const ipCount = await store.increment(`save:ip:${ip}:${iso.slice(0, 13)}`, 3600);
  if (ipCount > SAVE_LIMITS.perIpPerHour) {
    return { allowed: false, reason: "Too many saved reports from your connection. Try again later." };
  }
  const dayCount = await store.increment(`save:day:${iso.slice(0, 10)}`, 86400);
  if (dayCount > SAVE_LIMITS.perDay) {
    return { allowed: false, reason: "Saving is paused for today. Please try again tomorrow." };
  }
  return { allowed: true };
}
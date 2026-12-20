import type { CounterStore, LimitResult } from "./limits";

// The daily cap matches Resend's free plan (100 emails a day), so we never promise more than we can send.
export const LEAD_LIMITS = { perIpPerHour: 10, perDay: 100 } as const;

export async function checkLeadLimits(
  store: CounterStore,
  ip: string,
  now: Date = new Date(),
): Promise<LimitResult> {
  const iso = now.toISOString();
  const ipCount = await store.increment(`lead:ip:${ip}:${iso.slice(0, 13)}`, 3600);
  if (ipCount > LEAD_LIMITS.perIpPerHour) {
    return { allowed: false, reason: "Too many sign-ups from your connection. Try again later." };
  }
  const dayCount = await store.increment(`lead:day:${iso.slice(0, 10)}`, 86400);
  if (dayCount > LEAD_LIMITS.perDay) {
    return { allowed: false, reason: "Sign-ups are paused for today. Your report link still works." };
  }
  return { allowed: true };
}
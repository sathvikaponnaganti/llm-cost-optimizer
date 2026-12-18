export type CounterStore = {
  // Adds 1 to the counter for this key and returns the new count.
  // The counter expires after ttlSeconds.
  increment(key: string, ttlSeconds: number): Promise<number>;
};

export const LIMITS = {
  perIpPerHour: 10,
  perDay: 1000,
} as const;

export type LimitResult = { allowed: true } | { allowed: false; reason: string };

export async function checkLimits(
  store: CounterStore,
  ip: string,
  now: Date = new Date(),
): Promise<LimitResult> {
  const iso = now.toISOString();
  const hour = iso.slice(0, 13);
  const day = iso.slice(0, 10);

  const ipCount = await store.increment(`intake:ip:${ip}:${hour}`, 3600);
  if (ipCount > LIMITS.perIpPerHour) {
    return {
      allowed: false,
      reason: "Too many requests from your connection. Try again in an hour, or use the manual form.",
    };
  }

  const dayCount = await store.increment(`intake:day:${day}`, 86400);
  if (dayCount > LIMITS.perDay) {
    return {
      allowed: false,
      reason: "AI intake reached its daily limit. Please use the manual form, or try again tomorrow.",
    };
  }
  return { allowed: true };
}
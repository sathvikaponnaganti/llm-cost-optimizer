import { Redis } from "@upstash/redis";
import type { CounterStore } from "./limits";

export function createRedisStore(): CounterStore {
  const redis = Redis.fromEnv();
  return {
    async increment(key, ttlSeconds) {
      const count = await redis.incr(key);
      if (count === 1) await redis.expire(key, ttlSeconds);
      return count;
    },
  };
}
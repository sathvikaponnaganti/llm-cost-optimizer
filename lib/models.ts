export type Provider = "openai" | "anthropic";
export type Tier = "flagship" | "mid" | "small";

export type ModelInfo = {
  id: string;
  provider: Provider;
  name: string;
  tier: Tier;
  inputPerMillion: number; // USD per 1M input tokens
  outputPerMillion: number; // USD per 1M output tokens
  cacheReadPerMillion: number; // price of cached input tokens
  cacheWritePerMillion: number; // price to write tokens into the cache
  batchMultiplier: number; // 0.5 means batch costs 50% of normal
  sourceUrl: string;
  checkedOn: string;
};

const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC_URL = "https://platform.claude.com/docs/en/about-claude/pricing";

export const MODELS: ModelInfo[] = [
  {
    id: "openai-astra", provider: "openai", name: "GPT-6.3 Astra", tier: "flagship",
    inputPerMillion: 8, outputPerMillion: 40, cacheReadPerMillion: 0.4,
    cacheWritePerMillion: 10, batchMultiplier: 0.5, sourceUrl: OPENAI_URL, checkedOn: "2026-12-16",
  },
  {
    id: "openai-sol", provider: "openai", name: "GPT-6.2 Sol", tier: "mid",
    inputPerMillion: 2, outputPerMillion: 10, cacheReadPerMillion: 0.1,
    cacheWritePerMillion: 2.5, batchMultiplier: 0.5, sourceUrl: OPENAI_URL, checkedOn: "2026-12-16",
  },
  {
    id: "openai-luna", provider: "openai", name: "GPT-6 Luna", tier: "small",
    inputPerMillion: 0.1, outputPerMillion: 0.5, cacheReadPerMillion: 0.01,
    cacheWritePerMillion: 0.125, batchMultiplier: 0.5, sourceUrl: OPENAI_URL, checkedOn: "2026-12-16",
  },
  {
    id: "anthropic-fable", provider: "anthropic", name: "Claude Fable 5.2", tier: "flagship",
    inputPerMillion: 8, outputPerMillion: 40, cacheReadPerMillion: 0.2,
    cacheWritePerMillion: 10, batchMultiplier: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: "2026-12-16",
  },
  {
    id: "anthropic-sonnet", provider: "anthropic", name: "Claude Sonnet 5.5", tier: "mid",
    inputPerMillion: 2, outputPerMillion: 10, cacheReadPerMillion: 0.1,
    cacheWritePerMillion: 2.5, batchMultiplier: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: "2026-12-16",
  },
  {
    id: "anthropic-haiku", provider: "anthropic", name: "Claude Haiku 5.5", tier: "small",
    inputPerMillion: 0.1, outputPerMillion: 0.5, cacheReadPerMillion: 0.01,
    cacheWritePerMillion: 0.125, batchMultiplier: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: "2026-12-16",
  },
];

export function getModel(id: string): ModelInfo {
  const model = MODELS.find((m) => m.id === id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}
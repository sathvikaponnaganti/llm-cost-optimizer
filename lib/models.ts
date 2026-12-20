export type Provider = "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "groq";
export type Tier = "flagship" | "mid" | "small"; // the provider's own label
// Used for recommendations. 1 = frontier, 2 = strong general model, 3 = small or fast model.
export type QualityTier = 1 | 2 | 3;

export type ModelInfo = {
  id: string;
  provider: Provider;
  name: string;
  tier: Tier;
  qualityTier: QualityTier;
  inputPerMillion: number; // USD per 1M input tokens
  outputPerMillion: number; // USD per 1M output tokens
  cacheReadPerMillion: number; // price of cached input tokens (equals input when no caching is assumed)
  cacheWritePerMillion: number; // price to write tokens into the cache (not used in the maths yet)
  batchMultiplier: number; // 0.5 means batch costs 50% of normal; 1 means no batch discount
  sourceUrl: string;
  checkedOn: string;
};

const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC_URL = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE_URL = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL_URL = "https://docs.mistral.ai/models/pricing";
const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ_URL = "https://console.groq.com/docs/models";
const CHECKED = "2026-12-16";

export const MODELS: ModelInfo[] = [
  // OpenAI
  {
    id: "openai-astra", provider: "openai", name: "GPT-6.3 Astra", tier: "flagship", qualityTier: 1,
    inputPerMillion: 8, outputPerMillion: 40, cacheReadPerMillion: 0.4,
    cacheWritePerMillion: 10, batchMultiplier: 0.5, sourceUrl: OPENAI_URL, checkedOn: CHECKED,
  },
  {
    id: "openai-sol", provider: "openai", name: "GPT-6.2 Sol", tier: "mid", qualityTier: 2,
    inputPerMillion: 2, outputPerMillion: 10, cacheReadPerMillion: 0.1,
    cacheWritePerMillion: 2.5, batchMultiplier: 0.5, sourceUrl: OPENAI_URL, checkedOn: CHECKED,
  },
  {
    id: "openai-luna", provider: "openai", name: "GPT-6 Luna", tier: "small", qualityTier: 3,
    inputPerMillion: 0.1, outputPerMillion: 0.5, cacheReadPerMillion: 0.01,
    cacheWritePerMillion: 0.125, batchMultiplier: 0.5, sourceUrl: OPENAI_URL, checkedOn: CHECKED,
  },
  // Anthropic
  {
    id: "anthropic-fable", provider: "anthropic", name: "Claude Fable 5.2", tier: "flagship", qualityTier: 1,
    inputPerMillion: 8, outputPerMillion: 40, cacheReadPerMillion: 0.2,
    cacheWritePerMillion: 10, batchMultiplier: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED,
  },
  {
    id: "anthropic-sonnet", provider: "anthropic", name: "Claude Sonnet 5.5", tier: "mid", qualityTier: 2,
    inputPerMillion: 2, outputPerMillion: 10, cacheReadPerMillion: 0.1,
    cacheWritePerMillion: 2.5, batchMultiplier: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED,
  },
  {
    id: "anthropic-haiku", provider: "anthropic", name: "Claude Haiku 5.5", tier: "small", qualityTier: 3,
    inputPerMillion: 0.1, outputPerMillion: 0.5, cacheReadPerMillion: 0.01,
    cacheWritePerMillion: 0.125, batchMultiplier: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED,
  },
  // Google. Prices that change on a date: Gemini 3.8 Flash doubles on 2027-01-01 (VERIFY).
  {
    id: "google-argon", provider: "google", name: "Gemini 4 Argon", tier: "flagship", qualityTier: 1,
    inputPerMillion: 4, outputPerMillion: 20, cacheReadPerMillion: 0.2,
    cacheWritePerMillion: 4, batchMultiplier: 0.5, sourceUrl: GOOGLE_URL, checkedOn: CHECKED,
  },
  {
    id: "google-flash", provider: "google", name: "Gemini 3.8 Flash", tier: "mid", qualityTier: 2,
    inputPerMillion: 0.75, outputPerMillion: 3.75, cacheReadPerMillion: 0.075,
    cacheWritePerMillion: 0.75, batchMultiplier: 0.5, sourceUrl: GOOGLE_URL, checkedOn: CHECKED,
  },
  {
    id: "google-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", tier: "small", qualityTier: 3,
    inputPerMillion: 0.3, outputPerMillion: 2.5, cacheReadPerMillion: 0.03,
    cacheWritePerMillion: 0.3, batchMultiplier: 0.5, sourceUrl: GOOGLE_URL, checkedOn: CHECKED,
  },
  // Mistral (VERIFY all: sources disagreed on some prices)
  {
    id: "mistral-large", provider: "mistral", name: "Mistral Large 3", tier: "flagship", qualityTier: 2,
    inputPerMillion: 0.5, outputPerMillion: 1.5, cacheReadPerMillion: 0.05,
    cacheWritePerMillion: 0.5, batchMultiplier: 0.5, sourceUrl: MISTRAL_URL, checkedOn: CHECKED,
  },
  {
    id: "mistral-small", provider: "mistral", name: "Mistral Small 4", tier: "mid", qualityTier: 3,
    inputPerMillion: 0.15, outputPerMillion: 0.6, cacheReadPerMillion: 0.015,
    cacheWritePerMillion: 0.15, batchMultiplier: 0.5, sourceUrl: MISTRAL_URL, checkedOn: CHECKED,
  },
  {
    id: "mistral-ministral-3b", provider: "mistral", name: "Ministral 3 3B", tier: "small", qualityTier: 3,
    inputPerMillion: 0.1, outputPerMillion: 0.1, cacheReadPerMillion: 0.1,
    cacheWritePerMillion: 0.1, batchMultiplier: 0.5, sourceUrl: MISTRAL_URL, checkedOn: CHECKED,
  },
  // DeepSeek: peak-hour prices (off-peak is half). Only two models exist, so there is no mid tier.
  {
    id: "deepseek-pro", provider: "deepseek", name: "DeepSeek V4 Pro", tier: "flagship", qualityTier: 2,
    inputPerMillion: 1.32, outputPerMillion: 3.96, cacheReadPerMillion: 0.044,
    cacheWritePerMillion: 1.32, batchMultiplier: 1, sourceUrl: DEEPSEEK_URL, checkedOn: CHECKED,
  },
  {
    id: "deepseek-flash", provider: "deepseek", name: "DeepSeek Flash", tier: "small", qualityTier: 3,
    inputPerMillion: 0.3, outputPerMillion: 1.2, cacheReadPerMillion: 0.006,
    cacheWritePerMillion: 0.3, batchMultiplier: 1, sourceUrl: DEEPSEEK_URL, checkedOn: CHECKED,
  },
  // Groq, open-weight models (VERIFY ALL: prices come from third-party sites).
  // Caching and batch are not assumed, because I could not confirm them on an official page.
  {
    id: "groq-gpt-oss-120b", provider: "groq", name: "GPT-OSS 120B on Groq", tier: "flagship", qualityTier: 2,
    inputPerMillion: 0.15, outputPerMillion: 0.6, cacheReadPerMillion: 0.15,
    cacheWritePerMillion: 0.15, batchMultiplier: 1, sourceUrl: GROQ_URL, checkedOn: CHECKED,
  },
  {
    id: "groq-llama-70b", provider: "groq", name: "Llama 3.3 70B on Groq", tier: "mid", qualityTier: 3,
    inputPerMillion: 0.59, outputPerMillion: 0.79, cacheReadPerMillion: 0.59,
    cacheWritePerMillion: 0.59, batchMultiplier: 1, sourceUrl: GROQ_URL, checkedOn: CHECKED,
  },
  {
    id: "groq-llama-8b", provider: "groq", name: "Llama 3.1 8B on Groq", tier: "small", qualityTier: 3,
    inputPerMillion: 0.05, outputPerMillion: 0.08, cacheReadPerMillion: 0.05,
    cacheWritePerMillion: 0.05, batchMultiplier: 1, sourceUrl: GROQ_URL, checkedOn: CHECKED,
  },
];

export function getModel(id: string): ModelInfo {
  const model = MODELS.find((m) => m.id === id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}
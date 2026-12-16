export type WorkloadLine = {
  requestsPerMonth: number;
  inputTokens: number; // average input tokens per request
  outputTokens: number; // average output tokens per request
};

export type ModelPrice = {
  inputPerMillion: number; // USD per 1M input tokens
  outputPerMillion: number; // USD per 1M output tokens
};
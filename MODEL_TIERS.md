# Model Tiers

How the engine decides which cheaper models are acceptable for a user's quality requirement.

## Tier definitions

| Engine tier | Meaning | Allowed when the user says |
|---|---|---|
| 1 | Frontier: the strongest model a provider sells | "Must stay frontier", "Good enough is fine", "Cheapest that works" |
| 2 | Strong general model: close to frontier on most everyday tasks | "Good enough is fine", "Cheapest that works" |
| 3 | Small or fast model: fine for simple, high-volume work | "Cheapest that works" only |

The provider's own label (flagship, mid, small) is kept separately in the code (`tier`). The engine uses the quality tier (`qualityTier`) to decide what may be recommended, so a cheap model that a provider calls its "flagship" is not offered to someone who must stay frontier.

## Sources used for every placement

- Artificial Analysis LLM leaderboard (independent Intelligence Index, speed and price): https://artificialanalysis.ai/leaderboards/models
- Artificial Analysis model comparison page: https://artificialanalysis.ai/models
- How the Intelligence Index is built (v5, announced 2026-10-27): https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5
- Provider documentation, which says how each provider positions its own models: OpenAI https://developers.openai.com/api/docs/pricing, Anthropic https://platform.claude.com/docs/en/about-claude/pricing, Google https://ai.google.dev/gemini-api/docs/pricing, Mistral https://docs.mistral.ai/models/pricing, DeepSeek https://api-docs.deepseek.com/quick_start/pricing, Groq https://console.groq.com/docs/models

## Placements

"Index score" is the Artificial Analysis Intelligence Index value for that model on the date in the last column. Scores marked not checked were not recorded when this file was written. Until a score is filled in, the placement rests on the provider's own positioning and my judgment, and it is listed as judgment below.

| Provider | Model | Provider label | Engine tier | Index score | Basis | Checked |
|---|---|---|---|---|---|---|
| OpenAI | GPT-6.3 Astra | flagship | 1 | not checked | Provider's top model, priced at the top of its range | not checked |
| OpenAI | GPT-6.2 Sol | mid | 2 | not checked | Provider's mid-priced model | not checked |
| OpenAI | GPT-6 Luna | small | 3 | not checked | Provider's smallest, cheapest model | not checked |
| Anthropic | Claude Fable 5.2 | flagship | 1 | not checked | Provider's top model | not checked |
| Anthropic | Claude Sonnet 5.5 | mid | 2 | not checked | Provider's mid-priced model | not checked |
| Anthropic | Claude Haiku 5.5 | small | 3 | not checked | Provider's smallest, cheapest model | not checked |
| Google | Gemini 4 Argon | flagship | 1 | not checked | Priced as Google's top model on its pricing page. **Check this on the leaderboard: another Gemini 4 model may sit above it.** | not checked |
| Google | Gemini 3.8 Flash | mid | 2 | not checked | Provider's mid-priced model | not checked |
| Google | Gemini 3.5 Flash-Lite | small | 3 | not checked | Provider's smallest, cheapest model | not checked |
| Mistral | Mistral Large 3 | flagship | 2 | not checked | **Judgment**: labelled flagship by the provider, placed below frontier because it is priced far below the frontier models above | not checked |
| Mistral | Mistral Small 4 | mid | 3 | not checked | **Judgment**: priced like a small model | not checked |
| Mistral | Ministral 3 3B | small | 3 | not checked | Provider's smallest model | not checked |
| DeepSeek | DeepSeek V4 Pro | flagship | 2 | not checked | **Judgment**: DeepSeek's largest model, placed below frontier until a score supports a higher tier | not checked |
| DeepSeek | DeepSeek Flash | small | 3 | not checked | Provider's cheaper model | not checked |
| Groq (open-weight) | GPT-OSS 120B | flagship | 3 | not checked | **Judgment, kept deliberately low**: its price was not confirmed on an official page, so it is only offered when the user wants the cheapest that works | not checked |
| Groq (open-weight) | Llama 3.3 70B | mid | 3 | not checked | **Judgment**: open-weight model priced like a small model | not checked |
| Groq (open-weight) | Llama 3.1 8B | small | 3 | not checked | Smallest open-weight model | not checked |

## Where I had to use judgment

1. **Placing models by provider label and price, not by a recorded score.** The engine only knows three tiers, and most placements follow the provider's own flagship, mid and small labels. The score column is where each one gets checked against an independent number.
2. **Mistral Large 3, DeepSeek V4 Pro and the Groq models are deliberately placed lower** than their labels suggest. I preferred to under-recommend a cheap model over telling someone to move a quality-critical workload to a model I could not back with a score.
3. **Only one quality tier per model for every task type.** In reality the right tier depends on the task. Classification and extraction are usually fine on tier 3 models, while code generation and agentic work are more sensitive to model quality. The engine does not yet vary tiers by task type. The routing lever does reflect it, with an assumed share of easy requests sent to a small model (60% for classification, 40% for summarisation, 30% for chat and RAG, 10% for code and agentic). Those shares are assumptions, not measurements.
4. **Benchmarks change quickly.** A model's score and rank can move within weeks, so every placement here needs a re-check before it is relied on.

## What would change a placement

A model moves up a tier when its Intelligence Index score is within a few points of its provider's flagship, and down when a newer model of the same provider overtakes it. Add the new score and the date in the table when that happens.


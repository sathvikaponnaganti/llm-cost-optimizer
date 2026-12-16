# Pricing Sources

All prices are USD per 1M tokens, standard (non-priority) processing, short context.
Batch API = 50% off input and output on both providers listed so far.
Meterline committed-capacity discount is an assumption (flat 20% off list), not a provider price.

## OpenAI
Source: https://developers.openai.com/api/docs/pricing (checked 2026-12-16)

- gpt-6.3-astra (flagship): input $8.00 / output $40.00 — cached input $0.40 — 30m cache write $10.00, 12h write $20.00 — checked 2026-12-16
- gpt-6.2-sol (mid-tier): input $2.00 / output $10.00 — cached input $0.10 — 30m write $2.50, 12h write $5.00 — checked 2026-12-16
- gpt-6.1-terra (alternate mid): input $1.00 / output $5.00 — cached input $0.05 — checked 2026-12-16
- gpt-6-luna (smallest): input $0.10 / output $0.50 — cached input $0.01 — 30m write $0.125, 12h write $0.25 — checked 2026-12-16
- Batch: gpt-6.3-astra $4.00 / $20.00; gpt-6.2-sol $1.00 / $5.00; gpt-6-luna $0.05 / $0.25 — checked 2026-12-16
- Note: long-context (>272K input) rates are higher; the engine assumes short context.

## Anthropic
Source: https://platform.claude.com/docs/en/about-claude/pricing (checked 2026-12-16)

- Claude Fable 5.2 (flagship): input $8 / output $40 — 5m cache write $10, cache read $0.20 — checked 2026-12-16
- Claude Opus 5.5: input $4 / output $20 — 5m cache write $5, cache read $0.20 — checked 2026-12-16
- Claude Sonnet 5.5 (mid-tier): input $2 / output $10 — 5m cache write $2.50, cache read $0.10 — checked 2026-12-16
- Claude Haiku 5.5 (smallest): input $0.10 / output $0.50 (prompts up to 100K tokens; $0.50 / $2.50 above) — 5m cache write $0.125, cache read $0.01 — checked 2026-12-16
- Prompt caching: 5-minute write = 1.25x base input, 1-hour write = 2x, read = 0.1x on most models (0.05x on Sonnet/Opus 5.5, 0.025x on Fable 5.2) — same URL — checked 2026-12-16
- Batch API: 50% off input and output (Fable 5.2 $4/$20, Opus 5.5 $2/$10, Sonnet 5.5 $1/$5, Haiku 5.5 $0.05/$0.25) — same URL — checked 2026-12-16

## Google (Gemini)
TODO

## Mistral
TODO

## DeepSeek
TODO

## Open-weight model on a hosted provider (e.g. Llama on Groq)
TODO

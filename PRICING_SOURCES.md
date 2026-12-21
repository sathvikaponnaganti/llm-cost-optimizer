# Pricing Sources

All prices are USD per 1M tokens, standard processing, short context, unless noted.
Meterline committed-capacity discount is an assumption (flat 20% off list), not a provider price.

> Entries marked **[VERIFY]** could not be fully confirmed from an official page and must be
> checked against the live URL before submission. Update the "checked" date to the day you
> actually open the page.

## OpenAI
Source: https://developers.openai.com/api/docs/pricing (checked 2026-12-16)

- gpt-6.3-astra (flagship): input $8.00 / output $40.00 — cached input $0.40 — 30m cache write $10.00, 12h write $20.00 — checked 2026-12-16
- gpt-6.2-sol (mid-tier): input $2.00 / output $10.00 — cached input $0.10 — 30m write $2.50, 12h write $5.00 — checked 2026-12-16
- gpt-6.1-terra (alternate mid): input $1.00 / output $5.00 — cached input $0.05 — checked 2026-12-16
- gpt-6-luna (smallest): input $0.10 / output $0.50 — cached input $0.01 — 30m write $0.125, 12h write $0.25 — checked 2026-12-16
- Batch: gpt-6.3-astra $4.00 / $20.00; gpt-6.2-sol $1.00 / $5.00; gpt-6-luna $0.05 / $0.25 — checked 2026-12-16
- Long-context (>272K input) rates are higher; the engine assumes short context.

## Anthropic
Source: https://platform.claude.com/docs/en/about-claude/pricing (checked 2026-12-16)

- Claude Fable 5.2 (flagship): input $8 / output $40 — 5m cache write $10, cache read $0.20 — checked 2026-12-16
- Claude Opus 5.5: input $4 / output $20 — 5m cache write $5, cache read $0.20 — checked 2026-12-16
- Claude Sonnet 5.5 (mid-tier): input $2 / output $10 — 5m cache write $2.50, cache read $0.10 — checked 2026-12-16
- Claude Haiku 5.5 (smallest): input $0.10 / output $0.50 (prompts up to 100K tokens; $0.50 / $2.50 above) — 5m cache write $0.125, cache read $0.01 — checked 2026-12-16
- Prompt caching: 5-minute write = 1.25x base input, 1-hour write = 2x, read = 0.1x on most models (0.05x on Sonnet/Opus 5.5, 0.025x on Fable 5.2) — same URL — checked 2026-12-16
- Batch API: 50% off input and output — same URL — checked 2026-12-16

## Google (Gemini)
Source: https://ai.google.dev/gemini-api/docs/pricing  **[VERIFY: my copy of this page was dated 2026-10-19]**

Some Gemini prices change on a date. The engine needs an effective date per price.

- Gemini 4 Carbon (flagship, `gemini-4-carbon`): from 2026-12-01 input $4.00 / output $20.00 (was $2.00 / $10.00 through 2026-11-30) — cache read $0.20 [VERIFY] — Batch $2.00 / $10.00 [VERIFY] — checked 2026-12-21. Gemini 4 Argon (the older model, now deprecating) has the same price and is not modelled.
- Gemini 3.8 Flash (mid-tier, `gemini-3.8-flash`): through 2026-12-31 input $0.75 / output $3.75, from 2027-01-01 input $1.50 / output $7.50 — cache read $0.075 (then $0.15) plus storage $0.50 per 1M tokens per hour (then $1.00) — Batch $0.375 / $1.875 (then $0.75 / $3.75) — checked 2026-12-16
- Gemini 3.5 Flash-Lite (smallest, `gemini-3.5-flash-lite`): input $0.30 / output $2.50 — cache read $0.03 plus storage $1.00 per 1M tokens per hour — Batch $0.15 / $1.25 — checked 2026-12-16
- Batch API gives a 50% cost reduction on the paid tier (page states this).

## Mistral
Sources: https://docs.mistral.ai/inference/pricing and https://docs.mistral.ai/models/pricing  **[VERIFY]**

- Mistral Large 3 (flagship candidate): input $0.50 / output $1.50 — cached input $0.05 — checked 2026-12-16
- Mistral Large 4 **[VERIFY, sources disagree]**: the official docs page showed input $0.70 / output $2.10 / cached $0.07, but a third-party article says the regular rate is $1.36 / $4.18 after a two-week launch promotion from 2026-10-06. Open the official page and use what it shows.
- Mistral Medium 3.5: input $1.50 / output $7.50 — cached input $0.15 — checked 2026-12-16 (note: costs more than Large 3, so it is not a cheaper "mid" tier)
- Mistral Small 4 (mid-tier candidate): input $0.15 / output $0.60 — cached input $0.015 — checked 2026-12-16 (the marketing page mistral.ai/pricing showed $0.10 / $0.30, which conflicts; docs pages used here)
- Ministral 3 3B (smallest): input $0.10 / output $0.10 — checked 2026-12-16
- Batch API: Mistral's pricing page advertises 50% off batch requests **[VERIFY on the live page]**

## DeepSeek
Source: https://api-docs.deepseek.com/quick_start/pricing  (checked 2026-12-16)

Prices differ for peak and off-peak hours (off-peak is half of peak). Read the page for the exact hours. The engine should state which one it assumes.

- deepseek-flash (smallest): cache hit $0.003 off-peak / $0.006 peak; cache miss $0.15 / $0.30; output $0.60 / $1.20 — checked 2026-12-16
- deepseek-v4-pro (flagship): cache hit $0.022 off-peak / $0.044 peak; cache miss $0.66 / $1.32; output $1.98 / $3.96 — checked 2026-12-16
- Caching is automatic (cache-hit vs cache-miss tokens), with no separate write fee.
- DeepSeek lists only two current models, so there is no separate mid-tier. Note this in MODEL_TIERS.md.
- No batch discount found on the pricing page. **[VERIFY]** Treat batch savings as 0 unless the page lists one.

## Open-weight model on a hosted provider (Groq)
Official source: https://console.groq.com/docs/models  (groq.com/pricing redirects to the homepage)  **[VERIFY ALL]**

I could not confirm these from an official, current Groq page. The numbers below come from third-party sites and may be out of date. Open the official docs, check which Llama models are listed today, and replace anything that has changed.

- llama-3.1-8b-instant (smallest): input $0.05 / output $0.08 (third-party sources)
- llama-3.3-70b-versatile (larger Llama): input $0.59 / output $0.79 (third-party sources)
- gpt-oss-120b (open-weight alternative, if no current Llama fits): input $0.15 / output $0.60 (third-party, October 2026)
- Batch API: 50% off; prompt caching: reported as 50% off cached input **[VERIFY]**

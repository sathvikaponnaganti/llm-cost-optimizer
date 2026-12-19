## Day 1 — 2026-12-15
**Hours worked:** 0
**Shipped today:** Nothing; read the brief.
**Learned:** ...
**Stuck on:** ...
**Tomorrow:** Set up the project and repo.

## Day 2 — 2026-12-16
**Hours worked:** X
**Shipped today:** "First monthly cost function with tests, and pricing sources for Google, Mistral, DeepSeek and Groq."
**Learned:** ...
**Stuck on:** ...
**Tomorrow:** ...
## Day 3 — 2026-12-17
**Hours worked:** X
**Shipped today:** Typed model price list for OpenAI and Anthropic (with source URLs and check dates), caching and batch lever calculations, model recommendation by quality requirement, the workload form and results page with the form saved across reloads, and a first deployment on Vercel. 16 automated tests pass in CI.
**Learned:** Cost logic should be pure, tested functions kept out of the UI. A screenshot of my own page caught a real bug (see below). Price data needs effective dates and per-provider cache pricing, because Gemini prices change on set dates and cache pricing differs by provider.
**Stuck on:** The first results page showed an "optimised" spend higher than the current spend ($730 vs $240). The calculation was correct, but the decision logic never counted staying on the current model with caching as an option. I moved the decision into analyzeLine, so the optimised cost can never exceed the current cost, and added tests for it. I also lost time running npm from the outer folder instead of the project folder.
**Tomorrow:** Plain-English intake with schema validation and a manual-form fallback, then the API key, rate limiting and the daily spend cap.
## Day 4 — 2026-12-18
**Hours worked:** X
**Shipped today:** Zod schema that validates the AI intake output (with tests for invalid JSON, out-of-range values, unknown model ids and a cleaned "inferred" list). Server route /api/intake that calls Gemini with a 10-second timeout, a 1,500-character input limit and a manual-form fallback if anything fails. Intake prompt, with a fix so "GPT-4-class" maps to a flagship model. Per-IP rate limit (10 per hour) and a hard daily cap (1,000 calls) using Upstash Redis, checked before any AI call, and set to fail closed if Redis is down. Environment variables added on Vercel.
**Learned:** The AI's output must never be trusted raw: my first test mapped "GPT-4-class" to the cheapest model, and the AI listed its own field name in the guessed-fields list, so I fixed both in the prompt and in code. A change to an environment variable only reaches the live site after a redeploy. Vercel's runtime logs show the real error that visitors never see.
**Stuck on:** The live site kept returning the manual-form fallback. The Vercel log showed "invalid URL" for the Redis address, because the value had been pasted with quotation marks. The code worked on my computer, so the problem was only the saved value. Also lost time with route.ts created next to the intake folder instead of inside it.
**Tomorrow:** Fix the remaining live-site variables, connect the AI intake to the page with a review step and multiple workload lines, and add the ordered lever breakdown with a chart.

## Assumptions
- Live text chats count as customer conversations; I'll note the format in each entry.
- Cache write fees are ignored for now; cached input is charged at the cache-read price.
- Caching is applied first, then batch on what is left, so savings are not double counted.
- Quality tiers depend on the quality requirement for now; per-task-type tiers with sources (MODEL_TIERS.md) come later.
- "Current spend" assumes no caching or batch today; the levers show what they could add.
- Using the free .vercel.app address; no custom domain.
- Daily cap of 1,000 AI calls keeps worst-case spend around $3 a day (1,500 input characters, 1,200 output token cap); checked against Google's listed price for the model.
- If the rate-limit store is unreachable, the app refuses to call the AI and shows the manual form.
## Day 1 — 2026-12-15
**Hours worked:** 0
**Shipped today:** Nothing; read the brief.
**Learned:** ...
**Stuck on:** ...
**Tomorrow:** Set up the project and repo.

## Day 2 — 2026-12-16
**Hours worked:** X
**Shipped today:** Next.js + TypeScript + Tailwind scaffold, GitHub repo, green CI, OpenAI and Anthropic pricing sources.
**Learned:** ...
**Stuck on:** ...
**Tomorrow:** ...
## Day 3 — 2026-12-17
**Hours worked:** X
**Shipped today:** Typed model price list for OpenAI and Anthropic (with source URLs and check dates), caching and batch lever calculations, model recommendation by quality requirement, the workload form and results page with the form saved across reloads, and a first deployment on Vercel. 16 automated tests pass in CI.
**Learned:** Cost logic should be pure, tested functions kept out of the UI. A screenshot of my own page caught a real bug (see below). Price data needs effective dates and per-provider cache pricing, because Gemini prices change on set dates and cache pricing differs by provider.
**Stuck on:** The first results page showed an "optimised" spend higher than the current spend ($730 vs $240). The calculation was correct, but the decision logic never counted staying on the current model with caching as an option. I moved the decision into analyzeLine, so the optimised cost can never exceed the current cost, and added tests for it. I also lost time running npm from the outer folder instead of the project folder.
**Tomorrow:** Plain-English intake with schema validation and a manual-form fallback, then the API key, rate limiting and the daily spend cap.

## Assumptions
- Live text chats count as customer conversations; I'll note the format in each entry.
- Cache write fees are ignored for now; cached input is charged at the cache-read price.
- Caching is applied first, then batch on what is left, so savings are not double counted.
- Quality tiers depend on the quality requirement for now; per-task-type tiers with sources (MODEL_TIERS.md) come later.
- "Current spend" assumes no caching or batch today; the levers show what they could add.
- Using the free .vercel.app address; no custom domain.
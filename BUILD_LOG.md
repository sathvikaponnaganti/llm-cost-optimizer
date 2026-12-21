## Day 1 — 2026-12-15
**Hours worked:** 0
**Shipped today:** Nothing; read the brief.
**Learned:** ...
**Stuck on:** ...
**Tomorrow:** Set up the project and repo.

## Day 2 — 2026-12-16
**Hours worked:** 1.5
**Shipped today:** "First monthly cost function with tests, and pricing sources for Google, Mistral, DeepSeek and Groq."
**Learned:** ...
**Stuck on:** ...
**Tomorrow:** ...
## Day 3 — 2026-12-17
**Hours worked:** 3
**Shipped today:** Typed model price list for OpenAI and Anthropic (with source URLs and check dates), caching and batch lever calculations, model recommendation by quality requirement, the workload form and results page with the form saved across reloads, and a first deployment on Vercel. 16 automated tests pass in CI.
**Learned:** Cost logic should be pure, tested functions kept out of the UI. A screenshot of my own page caught a real bug (see below). Price data needs effective dates and per-provider cache pricing, because Gemini prices change on set dates and cache pricing differs by provider.
**Stuck on:** The first results page showed an "optimised" spend higher than the current spend ($730 vs $240). The calculation was correct, but the decision logic never counted staying on the current model with caching as an option. I moved the decision into analyzeLine, so the optimised cost can never exceed the current cost, and added tests for it. I also lost time running npm from the outer folder instead of the project folder.
**Tomorrow:** Plain-English intake with schema validation and a manual-form fallback, then the API key, rate limiting and the daily spend cap.
## Day 4 — 2026-12-18
**Hours worked:** 3
**Shipped today:** Zod schema that validates the AI intake output (with tests for invalid JSON, out-of-range values, unknown model ids and a cleaned "inferred" list). Server route /api/intake that calls Gemini with a 10-second timeout, a 1,500-character input limit and a manual-form fallback if anything fails. Intake prompt, with a fix so "GPT-4-class" maps to a flagship model. Per-IP rate limit (10 per hour) and a hard daily cap (1,000 calls) using Upstash Redis, checked before any AI call, and set to fail closed if Redis is down. Environment variables added on Vercel.
**Learned:** The AI's output must never be trusted raw: my first test mapped "GPT-4-class" to the cheapest model, and the AI listed its own field name in the guessed-fields list, so I fixed both in the prompt and in code. A change to an environment variable only reaches the live site after a redeploy. Vercel's runtime logs show the real error that visitors never see.
**Stuck on:** The live site kept returning the manual-form fallback. The Vercel log showed "invalid URL" for the Redis address, because the value had been pasted with quotation marks. The code worked on my computer, so the problem was only the saved value. Also lost time with route.ts created next to the intake folder instead of inside it.
**Tomorrow:** Fix the remaining live-site variables, connect the AI intake to the page with a review step and multiple workload lines, and add the ordered lever breakdown with a chart.

## Day 5 — 2026-12-19
**Hours worked:** 3
**Shipped today:** Got the AI intake working on the live site (Redis URL and token, Gemini key). Connected the intake to a multi-line form with a review step where guessed fields are tagged. Added the ordered lever breakdown (downgrade, caching, batch, routing, 20% committed-capacity discount) with a lever chart. Added a usage-cap tip after my first customer conversation. Wrote up that conversation. Created the Supabase project and tables.
**Learned:** A deployed site hides the real error from visitors, so the server log is the only way to find it. A changed environment variable only reaches the live site after a redeploy. A screenshot of my own page is a better test than the unit tests: it showed an "optimised" cost higher than the current one.
**Stuck on:** The live intake kept returning the fallback: first an invalid Redis URL, then a wrong token, then a Gemini 400. All three were wrongly pasted environment variables. Also only 1 of the 3 required customer conversations had replied.
**Tomorrow:** Saved reports with public read-only links, the share preview image, and lead capture.

## Day 6 — 2026-12-20
**Hours worked:** 4
**Shipped today:** Saved reports with a public read-only page (names stripped, numbers recalculated by the server). A dynamic share preview image with Twitter/X card tags. Lead capture stored in Supabase, with a Resend email. Rate limits on saving reports and on sign-ups. A "read-only snapshot" label on shared pages.
**Learned:** `next build` can fail even when lint, type-check and tests pass. Supabase has separate publishable and secret keys, and the secret one is for the server. Resend only delivers to the account owner until a domain is verified.
**Stuck on:** The Vercel build failed with a Next.js "cache components" error on the dynamic report page. My first fix, an empty config, removed the Tailwind loader and the deployed page lost its styling. I restored the original file from git history and removed only the problem setting. Saving reports returned a 403 until I put the project URL and the secret key in the right variables.
**Tomorrow:** Add the remaining providers to the engine, finish the documents, run Lighthouse, record the demo and submit.

## Day 7 — 2026-12-21 (deadline day)
**Hours worked:** 4
**Shipped today:** Models for six providers with separate quality tiers (fixed Google's flagship to Gemini 4 Carbon). MODEL_TIERS.md, README, ARCHITECTURE, PROMPTS, TESTS, GTM, UNIT_ECONOMICS, METRICS, LANDING_COPY, RETRO. [Add: Lighthouse scores, demo video, customer conversations, submission.]
**Learned:** I learned that finishing a project involves more than writing code. Testing, checking pricing sources, documenting assumptions and verifying the deployed application are equally important. I also learned to be careful with AI-generated information and verify important details myself.
**Stuck on:** I had limited time on the deadline day and needed to finish several documents and final checks. I also had only one genuine customer response instead of the three planned conversations, so customer feedback was limited.
**Tomorrow:** Submitted.


## Assumptions
- Live text chats count as customer conversations; I'll note the format in each entry.
- Cache write fees are ignored for now; cached input is charged at the cache-read price.
- Caching is applied first, then batch on what is left, so savings are not double counted.
- Quality tiers depend on the quality requirement for now; per-task-type tiers with sources (MODEL_TIERS.md) come later.
- "Current spend" assumes no caching or batch today; the levers show what they could add.
- Using the free .vercel.app address; no custom domain.
- Daily cap of 1,000 AI calls keeps worst-case spend around $3 a day (1,500 input characters, 1,200 output token cap); checked against Google's listed price for the model.
- If the rate-limit store is unreachable, the app refuses to call the AI and shows the manual form.
- Routing assumes 10% to 60% of requests can go to a small model, depending on the task type (assumption, not a measurement).
- Meterline's committed-capacity discount is a flat 20% off list price, as the brief states.
- DeepSeek is modelled at peak-hour prices, the cautious choice.
- Prices marked VERIFY in PRICING_SOURCES.md could not be confirmed on an official page.
- Resend's free plan only delivers to the account owner without a verified domain, so a failed email never loses the lead.
- Live text chats count as customer conversations, and I note the format in each entry.

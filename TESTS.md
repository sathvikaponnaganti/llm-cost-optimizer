# Tests

All tests are automated with [Vitest](https://vitest.dev/) and live next to the code in `lib/`.

## How to run

```bash
npm install
npm test            # runs every test once
npm run lint        # ESLint
npm run typecheck   # next typegen && tsc --noEmit
```

The same three commands run in GitHub Actions on every push to `main` (`.github/workflows/ci.yml`).

## Requirements from the brief

- At least 8 tests in total: there are 55.
- At least 5 on the cost engine, including one that proves levers are not double counted: see `levers.test.ts`, `breakdown.test.ts`, `cost.test.ts`, `analyze.test.ts`, `recommend.test.ts`.
- At least 2 on validating LLM output: see `intake-schema.test.ts` (7 tests) and `intake-prompt.test.ts` (2 tests).

## Test files

### Cost engine

**`lib/cost.test.ts`** (2 tests): the base monthly cost formula.
- adds input cost and output cost
- costs nothing when there are no requests

**`lib/levers.test.ts`** (4 tests): caching and batch levers.
- equals the plain cost when no lever is used
- charges the cheaper cache price for the cached share of input
- applies the batch discount to the share of requests that can wait
- does not double count: combined savings are less than the sum of each lever on its own (**the no-double-counting proof**)

**`lib/breakdown.test.ts`** (5 tests): the ordered lever breakdown (downgrade, caching, batch, routing, committed capacity).
- steps add up exactly to current cost minus final cost
- does not count caching savings on a model that was replaced (**second no-double-counting proof**)
- does no routing when the user must stay on a frontier model
- takes exactly 20% off whatever cost is left for the committed discount
- finds no downgrade or routing savings when already on the cheapest model

**`lib/analyze.test.ts`** (3 tests): the decision for one workload line.
- never reports an optimised cost above the current cost (this test came from a real bug, see `RETRO.md`)
- recommends staying and using caching when no allowed model is cheaper
- recommends switching when a cheaper allowed model exists

**`lib/recommend.test.ts`** (3 tests): which models may be recommended.
- never recommends a model below the quality requirement
- returns at most 3 options, cheapest first
- offers the cheapest model overall when the user wants the cheapest that works

**`lib/models.test.ts`** (5 tests): the price catalog.
- has unique ids
- covers at least six providers
- has a source URL, a quality tier and positive prices for every model
- never charges more for cached input than for normal input
- throws a clear error for an unknown model

**`lib/workload.test.ts`** (4 tests): multi-line workloads.
- adds up the cost of every line and never exceeds the current cost
- asks for a model when a line has none
- treats an unknown saved model id as missing
- converts an intake line and keeps the inferred list

**`lib/workload-levers.test.ts`** (1 test)
- lever totals add up to current cost minus optimised cost across several lines

### Validating LLM output

**`lib/intake-schema.test.ts`** (7 tests): the AI reply is never trusted until it passes this schema.
- accepts a valid reply
- accepts JSON wrapped in a code fence
- rejects text that is not JSON
- rejects out-of-range values
- rejects a reply with no workload lines
- replaces an unknown model id with null and marks it as inferred
- removes the field names "inferred" and "label" from the inferred list

**`lib/intake-prompt.test.ts`** (2 tests): the prompt itself.
- lists every known model id so the AI can only pick real ones
- tells the AI to treat user text as data

### Abuse protection

**`lib/limits.test.ts`** (5 tests): per-IP and daily limits on the AI intake endpoint, tested with a fake counter store.
- allows a request under the limits
- blocks one IP after its hourly limit
- does not block a different IP
- blocks everyone once the daily cap is reached
- starts a new count on a new day

### Saved reports, share previews and leads

**`lib/report.test.ts`** (6 tests)
- creates report ids that pass the format check and differ each time
- rejects malformed ids
- drops names, emails and company fields so they never reach the public report
- rejects out-of-range numbers and too many lines
- gives saved lines generic labels
- blocks one IP after its hourly limit for saving reports

**`lib/og-text.test.ts`** (3 tests): the text on the share preview image.
- shows the yearly savings for a report with real savings
- does not invent savings for an already efficient setup
- falls back to a generic headline when the report is not found

**`lib/lead.test.ts`** (5 tests)
- accepts a valid lead and lowercases the email
- rejects an invalid email and a malformed report id
- rejects an unknown spend band
- blocks one IP after its hourly sign-up limit
- the report email links to the public report page

## What is not tested

- The API routes (`/api/intake`, `/api/reports`, `/api/leads`, `/api/og/[id]`) and the React pages have no automated tests. I checked them by hand on localhost and on the deployed site.
- The live Gemini, Supabase, Upstash and Resend calls are not tested automatically.
- CI runs lint, type-check and tests, but not `next build`. One build-only error (a Next.js "cache components" setting) got past those three checks and was found by running the build locally.

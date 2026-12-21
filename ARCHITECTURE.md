# Architecture

## System diagram

```mermaid
flowchart TD
    V["Visitor browser: React page, form saved in localStorage"]
    INT["POST /api/intake"]
    REDIS[("Upstash Redis: per-IP and daily counters")]
    GEM["Gemini 3.5 Flash-Lite"]
    ENG["Cost engine: pure TypeScript functions"]
    SAVE["POST /api/reports"]
    DB[("Supabase Postgres: reports and leads")]
    LEAD["POST /api/leads"]
    MAIL["Resend email"]
    PUB["GET /r/id: public read-only report"]
    OG["GET /api/og/id: share preview image"]

    V -->|"1. plain-English text"| INT
    INT -->|"2. check limits"| REDIS
    INT -->|"3. prompt plus text"| GEM
    GEM -->|"4. JSON"| INT
    INT -->|"5. Zod validation, then lines or fallback message"| V
    V -->|"6. user reviews and edits"| ENG
    ENG -->|"7. results and chart"| V
    V -->|"8. save"| SAVE
    SAVE -->|"limits"| REDIS
    SAVE -->|"9. models, volumes, savings only"| DB
    V -->|"10. email, optional company, role, spend band"| LEAD
    LEAD -->|"limits"| REDIS
    LEAD --> DB
    LEAD --> MAIL
    PUB --> DB
    OG --> DB
```

## Data flow, from plain English to final report

1. The visitor types a description (up to 1,500 characters) or fills the form by hand.
2. `/api/intake` checks the per-IP and daily limits in Redis. If the counter store is unreachable, it refuses and the manual form is shown (fail closed).
3. The route sends the text and the system prompt to Gemini with a 10-second timeout.
4. The reply is parsed and validated with a Zod schema. Invalid replies, unknown model ids and out-of-range numbers never reach the page.
5. The page shows the extracted lines for review. Guessed values are marked. Nothing is calculated until the user presses Calculate.
6. The cost engine (pure TypeScript in `lib/`) runs in the browser: current cost per line, the cheapest allowed models, and the five levers in a fixed order.
7. The results page shows headline numbers, a per-line breakdown with the top three options, and a lever chart.
8. "Save and get a shareable link" sends only models, volumes and settings (no names) to `/api/reports`. The server recalculates the numbers itself, stores a row in Supabase and returns a 10-character random id.
9. The public page `/r/[id]` reads that row, recomputes the results from the stored inputs and shows a read-only copy. `/api/og/[id]` draws the preview image.
10. An optional email form posts to `/api/leads`. The lead is stored first, then Resend tries to send the link. A failed email never loses the lead.

## Why this stack

- **Next.js (App Router) with TypeScript on Vercel.** One project holds the pages, the server routes that keep API keys off the client, and the share-preview image (`next/og`). Deployment from GitHub is automatic, and the free plan is enough. I already knew React from the MERN stack, so I could spend the time on the cost logic.
- **TypeScript over JavaScript.** The engine passes prices and shares around, and types caught mistakes early.
- **Tailwind.** Quick, consistent styling, with no component library to load.
- **Zod.** One schema both validates the AI reply and documents its shape.
- **Vitest.** Fast and works with TypeScript without extra setup.
- **Supabase (Postgres).** A real database with a free tier. Row level security is on with no public policies, so only the server (using the secret key) can read or write.
- **Upstash Redis.** Serverless functions have no shared memory, so rate-limit counters need an external store.
- **Resend.** Simple email API. Without a verified domain it only delivers to the account owner, so the app tells the visitor when an email could not be sent.

## How LLM cost and latency are kept bounded

- The LLM is used in one place only. All pricing maths is deterministic code, so a bad model reply cannot change a number.
- A small, cheap model (Gemini 3.5 Flash-Lite), temperature 0, 1,500-character input limit, 1,200-token output cap and a 10-second timeout.
- Per-IP limit of 10 AI calls an hour and a **hard site-wide cap of 1,000 AI calls a day**, checked before any call is made.
- Worst case at the cap: each call is about 1,100 input tokens and at most 1,200 output tokens. At the prices on Google's page ($0.30 and $2.50 per million tokens, to be re-checked), that is roughly $0.0033 a call, or **about $3.30 a day**, below the $5 limit.
- When the daily cap is hit, the endpoint returns a message that AI intake is paused and points to the manual form. The calculator keeps working.
- If Redis is down, the app refuses to call the AI instead of calling it without limits.
- Saving reports (20 an hour per IP, 2,000 a day) and lead sign-ups (10 an hour per IP, 100 a day, matching Resend's free daily email limit) have their own limits.
- Share images are cached (`Cache-Control`), so link-preview bots do not hit the database repeatedly.

## Privacy

- Public reports store models, volumes, settings and savings only. Free-text workload names are never stored in a public report: saved lines get generic names ("Workload 1").
- Emails, company names, roles and spend bands live in a separate `leads` table that the public page never reads.

## What I would change to handle 10,000 reports a day

- **Cache the public report pages.** Reports never change, so they can be generated once and served from the CDN indefinitely instead of read from the database on every visit.
- **Move rate limiting to the edge** (middleware) so abusive traffic is rejected before it reaches a function, and add bot protection such as Cloudflare Turnstile on the save and email forms.
- **Send email from a queue** with a verified domain, retries and bounce handling, instead of inside the request.
- **Database:** connection pooling, an index on `leads.report_id` and `created_at`, and a retention policy.
- **Put the AI intake behind a queue or budget service** with per-day spend tracking by actual tokens (not call count), and alerts when spend reaches 50% and 80% of the cap.
- **Observability:** structured logs, error tracking and a dashboard for save rate, email delivery and AI failures.
- **Price data as data:** move prices from code into a versioned table with effective dates (some prices change on set dates, for example Gemini 3.8 Flash on 2027-01-01) and an automated check against provider pages.

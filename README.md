# LLM Cost Optimizer

A free web app that turns a description of your LLM usage into an instant cost breakdown: what you spend today, which cheaper models would meet your quality needs, which pricing levers (caching, batch, routing) you are missing, and your monthly and annual savings. It is for engineers and founders who picked one model at launch and never revisited it, and it is a lead-generation asset for Meterline (a fictional company created for this assignment).

**Live site**: [Open Meterline Calculator](https://llm-cost-optimizer-ndqck4gmf-sathvikaponnaganti6300-5086.vercel.app)

**Demo video**:https://www.youtube.com/watch?v=8mt0pVtQz0c

## Screenshots

![Calculator with the plain-English intake box](docs/screenshots/calculator.png)
![Results with the lever chart](docs/screenshots/results.png)
![Shared read-only report](docs/screenshots/shared-report.png)
![Share preview image](docs/screenshots/share-preview.png)

## What it does

- **Plain-English intake**. Describe your workload in your own words. An LLM turns it into structured lines. You review and edit every value (guessed ones are marked) before anything is calculated. If the AI fails, the manual form still works.
- **Cost engine**. Deterministic TypeScript, no AI. For each line: current monthly cost, model downgrade, prompt caching, batch pricing, routing a share of easy requests to a small model, and an assumed flat 20% Meterline committed-capacity discount. Levers are applied in a fixed order so nothing is double counted.
- **Results page.** Headline numbers, a per-line breakdown with the top three options, a lever chart, and honest messages: under $50 a month it says the setup is already efficient, over $1,000 it mentions Meterline.
- **Shareable reports.** Each saved report gets a public read-only URL with a share preview image. Names, emails and companies are never part of it.
- **Lead capture.** Email (with optional company, role and spend band) is stored in Supabase and a link is emailed through Resend.
- **Abuse protection.** Per-IP limits and a hard daily cap on AI calls, with a 1,500-character input limit.

More detail: [ARCHITECTURE.md](ARCHITECTURE.md), [PROMPTS.md](PROMPTS.md), [TESTS.md](TESTS.md), [MODEL_TIERS.md](MODEL_TIERS.md), [PRICING_SOURCES.md](PRICING_SOURCES.md).

## Quick start

Requires Node.js 24 (the version used in CI).

```bash
git clone https://github.com/sathvikaponnaganti/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
```

Create a file named `.env.local` in the project root (it is git-ignored):

```
GEMINI_API_KEY=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
```

Run locally:

```bash
npm run dev      # http://localhost:3000
npm test         # 55 tests
npm run lint
npm run typecheck
npm run build
```

The calculator works without any keys. Only the AI intake needs `GEMINI_API_KEY` and the Redis values, saving reports needs Supabase, and the email needs Resend.

### Environment variables

| Variable | Used for |
|---|---|
| `GEMINI_API_KEY` | Plain-English intake (server only) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limits and the daily cap |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Saved reports and leads. Use the secret key, never the publishable key |
| `RESEND_API_KEY` | Report email |
| `RESEND_FROM` (optional) | Sender address. Defaults to Resend's test sender |

### Database

Run this once in the Supabase SQL editor:

```sql
create table reports (
  id text primary key,
  created_at timestamptz not null default now(),
  lines jsonb not null,
  current_cost numeric not null,
  optimised_cost numeric not null,
  monthly_savings numeric not null
);

create table leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  report_id text not null references reports(id),
  email text not null,
  company text,
  role text,
  spend_band text,
  wants_call boolean not null default false
);

alter table reports enable row level security;
alter table leads enable row level security;
```

With row level security on and no public policies, only the server (using the secret key) can read or write these tables.

### Deploy

1. Push to GitHub and import the repository in Vercel (Next.js is detected automatically).
2. In the project's **Settings, Environment Variables**, add the variables above (no quotation marks around values).
3. Redeploy. A changed variable only reaches a deployment built after the change.

## Decisions

1. **AI only where it helps.** The LLM turns text into structured fields. Every price, saving and recommendation is deterministic code, because a model should not be allowed to change a number.
2. **Never trust the AI's reply.** It must pass a Zod schema, unknown model ids become "choose a model", and the user reviews every value. I found this the hard way when the first prompt mapped "GPT-4-class" to the cheapest model.
3. **Fail closed.** If the rate-limit store is down, the app refuses to call the AI instead of calling it unprotected. A hard daily cap of 1,000 AI calls keeps the worst case around $3.30 a day, below the $5 limit.
4. **Reports are immutable, anonymous snapshots.** Free-text names are dropped, the server recalculates the numbers, and emails live in a separate table. The cost is that a link shows the numbers as they were when saved.
5. **Conservative quality tiers.** When I could not back a cheap model with a benchmark score, I placed it in a lower tier so it is only offered to someone who wants "cheapest that works". I would rather under-recommend than tell someone to move a quality-critical workload to a model I cannot justify. See [MODEL_TIERS.md](MODEL_TIERS.md).

## Assumptions and known limits

- **Routing shares and the 20% discount are assumptions, not measurements.** Routing assumes 10% to 60% of requests can go to a small model depending on the task type, and Meterline's discount is a flat 20% off list price, as the brief says.
- **Prices need re-checking.** Every price is listed with its source in [PRICING_SOURCES.md](PRICING_SOURCES.md). Entries marked VERIFY (some Mistral, DeepSeek, Google cache and all Groq prices) could not be fully confirmed on an official page. Some prices change on a set date (Gemini 3.8 Flash on 2027-01-01).
- **One quality tier per model for every task type.** The engine does not yet vary tiers by task type. Cache write fees and long-context surcharges are not modelled.
- **Email delivery.** Without a verified sending domain, Resend only delivers to the account owner's address. The lead is still stored, and the visitor is told when the email could not be sent.
- **Tests cover the engine, validation, limits and report/lead logic.** The API routes and pages were checked by hand. CI runs lint, type-check and tests, not `next build`.
- **Lighthouse (mobile, deployed site, Chrome DevTools on a laptop, 2026-12-21):** three runs gave Performance 76, 99 and 98 (the first run came right after a cold load), with Accessibility 100, Best Practices 100 and SEO 100 on every run.
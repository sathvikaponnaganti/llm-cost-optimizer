# Retro

## 1. The hardest bug you hit, and how you found it

The hardest bug was not in the code. After I deployed the AI intake, the live site always showed the manual-form fallback, while the same code worked on my computer.

The fallback message is deliberately vague for visitors, so my first step was to make the server log the real reason. Vercel's runtime logs then showed a different error each time I fixed the previous one: `limit check failed: Upstash Redis client was passed an invalid URL`, then `WRONGPASS invalid or missing auth token`, then `Gemini returned 400`. Because the same code and the same `.env.local` values worked locally, the problem had to be the values saved on Vercel. [Add what you suspected first, in your own words.]

Each one was a copy-and-paste mistake in the environment variables: a value pasted with quotation marks around it, or the wrong value in the wrong field. I also learned that a variable only reaches the live site after a redeploy, so some of my correct fixes looked like they had failed. What worked was removing each variable, adding it again with a clean value (no quotes, no trailing space), redeploying, and reading the new log line.

The Supabase setup repeated the pattern. I had put the publishable key where the project URL belonged, and the log said it could not parse a URL starting with `sb_publishable_`. The same method fixed it, and the key that made the insert fail with a 403 was the wrong key type, not a code problem.

What I would do differently: log the real error from the first deploy (without showing it to visitors), and check the format of each variable before saving it.

## 2. A decision you reversed during the week, and what changed your mind

My first version of the results logic compared my current model against a list of cheaper models and showed the cheapest one as the "optimised" cost. I had not counted the option of staying on my current model and simply turning on caching.

A screenshot of my own page showed the problem. With GPT-6.2 Sol selected and "Must stay frontier", current spend was $240 and the "optimised" spend was $730. An optimised number higher than the current one is nonsense. I checked the arithmetic by hand and the maths was right. The decision was wrong: the only allowed models were flagships, and all of them cost more than Sol with caching, which comes to about $184. So the honest answer was to stay on Sol and use caching.

I reversed the design. I moved the decision into one function, `analyzeLine`, where staying on the current model with caching and batch is always an option, so the optimised cost can never exceed the current cost. I added tests for it, and the page now says "stay on GPT-6.2 Sol and use caching and batch" in that case.

A smaller reversal came later. When I added six providers, the engine started recommending an open-weight model on Groq at a 98% saving, based on a price I could not confirm on an official page. I moved it to the lowest quality tier, so it is only offered when the user wants "cheapest that works", and I marked its price as unverified.

## 3. How your intake prompt evolved

The first version returned JSON in the right shape, so the schema accepted it, but one input showed it was still wrong.

The input that broke it was: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets." The AI mapped "GPT-4-class" to `openai-luna`, the smallest and cheapest model in my list. That would have understated what the user pays today and therefore their savings. The same reply also put the word `inferred` inside its own list of guessed fields.

Some behaviour was right and worth keeping: it turned "200k tickets a night" into 6,000,000 requests a month, set a high batch share for the overnight job, and returned `modelId: null` for the job where no model was named.

My fixes had two layers. In the prompt I added two rules: older or "-class" names mean a flagship model (never a small one unless the user says so), and the inferred list must never contain "inferred" or "label". Because a prompt can fail, I also made the code remove those words, turn unknown model ids into null, and added a test for it. After the change the same input mapped to `openai-astra` and the guessed-fields list was clean.

The lesson: use the prompt to make good answers likely, and use code and the schema to make bad answers harmless.

## 4. How you used AI coding tools

I used an AI chat assistant (Claude) throughout the project: to plan the work, write most of the code and the first drafts of the documents, research prices, and walk me through setup steps and errors. I did not write this app unaided, and I want that to be clear. What I did myself: I set up and ran everything on my own computer and accounts (GitHub, Vercel, Supabase, Upstash, Resend and Google AI Studio), ran every test and build, read the logs and debugged the deployment, made the product and risk decisions, and held the customer conversation.

What I did not trust it with: prices, benchmark claims and anything about my users. Every price is listed with its source, and entries I could not confirm on an official page are marked VERIFY. [Add what you personally checked.]

Times it was wrong:
- It told me to replace `next.config.ts` with an empty config to fix a build error. That removed the Tailwind loader, and the deployed page showed plain unstyled HTML. I recovered the original file from my first git commit and removed only the setting that caused the error.
- It named Gemini 4 Argon as Google's flagship, from an older copy of the pricing page. When I looked at the leaderboard I saw the family had several models, and the flagship is Gemini 4 Carbon.
- It miscounted my tests twice, so I compared its numbers with my own `npm test` output.

I also made a mistake of my own: I pasted a Markdown table row into a TypeScript file, and the Problems panel in VS Code is what caught it.

## 5. Self-rating, 1 to 10

Give your own honest ratings, with one sentence of reasoning each. Do not copy mine, because I do not know your week.

- **Discipline:** [your rating] / 10. [one sentence, for example: commits on how many distinct days, how many build log entries written on the day]
- **Code quality:** [your rating] / 10. [one sentence]
- **Design sense:** [your rating] / 10. [one sentence]
- **Problem-solving:** [your rating] / 10. [one sentence]
- **Product thinking:** [your rating] / 10. [one sentence, for example: how many real conversations you managed]

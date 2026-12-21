\# Dev log



Technical notes on what was built, what broke and what I decided. (BUILD\_LOG.md is the day-by-day record; this file is the engineering story.)



\## 2026-12-16: foundation



\- Scaffolded a TypeScript project and wrote the cost engine as pure functions with a fixed lever order (downgrade, caching, batch, routing, committed discount) and a waterfall so per-lever savings sum to the total.

\- Wrote 12 Vitest tests on synthetic fixture models so tests do not depend on real prices, including one that proves caching is priced on the recommended model and not the replaced one.

\- Added a GitHub Actions workflow and got the first green run.

\- Git trouble: pushes failed with a 403 because the laptop had another account's saved credentials. I removed the stored credential and re-authenticated. The first commit was also attributed to a stranger's GitHub account because I used a placeholder noreply email; I fixed it with my real numeric GitHub ID and git push --force-with-lease (safe because the repo had one commit).



\## 2026-12-20: data, app, deploy, intake



\- Read prices from official pages for 6 providers (18 models). Groq was left out because its pricing page redirects to the homepage and no official per-model page could be read. Gemini 3.8 Flash uses its 2027-01-01 price; DeepSeek uses peak rates.

\- Built the Next.js app: persistent form, results page, top-3 options, lever chart, honest low-savings messaging, share URLs that carry the workload (no database) and a dynamic OG image. Deployed to Vercel.

\- Built the plain-English intake: a Zod schema shared by the form, share links and LLM output; per-IP rate limit, input cap and a daily spend reservation; fallback to the manual form on any failure.

\- Git conflict: a README edit made in the GitHub browser (and then deleted) conflicted with my local README. Resolved with git pull --rebase, kept my version.

\- Bug found by smoke-testing the results page: a chat workload showed a 99% saving. Cause: tiers were assigned by vendor class (flagship/mid/small), so a small model sat in the "mid" tier. Replaced it with a rule based on the Artificial Analysis Intelligence Index, and stopped recommending models without a verified score.

\- Known weakness: scores were read via sites that republish the AA leaderboard and are for max reasoning effort; token usage is not modelled, so real savings can be lower.


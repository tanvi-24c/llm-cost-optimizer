# <APP NAME — naam chunna bhi assignment ka hissa hai>

> **Status: work in progress.** Live URL, screenshots and demo video are added at the end.

<2–3 sentences: what it is and who it is for. Example: A free tool that shows
engineers and founders how much they overspend on LLM APIs and which cheaper
model, caching or batch option would cut the bill. Built as a lead-generation
asset for Meterline (fictional).>

- **Live demo:** TODO (Vercel URL)
- **Demo video:** TODO
- **Screenshots:** TODO (3+: input form, results page, shared report / OG image)

## Quick start

```bash
git clone https://github.com/tanvi-24c/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
npm test          # cost-engine tests
npm run dev       # once the Next.js app is added
```

Environment variables (add to `.env.local`, never commit):

| Variable | Used for |
|---|---|
| `LLM_API_KEY` | plain-English intake (server only) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` | storing leads and reports |
| `RESEND_API_KEY` | report emails |
| `DAILY_LLM_BUDGET_USD` | hard daily cap (default 3) |

Deploy: TODO (Vercel steps once the app exists).

## How the cost engine works

All maths is deterministic code, not an LLM. Levers are applied in this order so
savings are never double-counted: **downgrade → caching → batch → routing →
committed discount (20%, flat, Meterline assumption)**. Each lever is priced on
the model recommended by the step before it. Per-lever savings sum exactly to
total savings.

Sources for every price: `PRICING_SOURCES.md`. Quality tiers: `MODEL_TIERS.md`.

## Decisions

1. **Waterfall lever order instead of independent savings.** Caching on a model
   you replace is not a real saving, so every lever is priced on the target model
   and the tests prove the lever savings sum to the total.
2. **Gemini 3.8 Flash priced at its 2027-01-01 rate.** Google's promo price ends
   on 2026-12-31 and the tool launches after that, so a promo number would
   overstate savings.
3. **DeepSeek priced at peak rates.** Off-peak is exactly half; using peak is the
   conservative choice because most traffic cannot be scheduled.
4. **Groq left out rather than guessed.** Its pricing page now redirects to the
   homepage and no official per-model page could be read, so Together-hosted
   open-weight models cover the requirement instead.
5. **Assumed 90% cache hit rate and per-task "easy traffic" splits for routing**
   (classification 70%, chat 50%, summarisation/RAG 40%, code 20%, agentic 15%).
   These are judgement calls, shown to the user as assumptions.

## Known limitations

- Long-context surcharges (OpenAI >272K, Haiku >100K) and Gemini explicit-cache
  storage fees are not modelled.
- Prices change often; see the "checked on" dates in `PRICING_SOURCES.md`.

## Documentation

`ARCHITECTURE.md`, `BUILD_LOG.md`, `RETRO.md`, `TESTS.md`, `PRICING_SOURCES.md`,
`MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`,
`CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, `METRICS.md`

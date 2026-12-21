# LLM Cost Optimizer

A free web app that shows engineers and founders how much they overspend on LLM
APIs and exactly which levers fix it: a cheaper model, prompt caching, batch
pricing or routing. Built for **Meterline** (fictional), which sells
committed-use LLM capacity at a discount, so teams with large inefficient bills are
its natural customers.

- **Live demo:** https://llm-cost-optimizer-weld.vercel.app
- **Demo video:** TODO
- **Screenshots:** TODO (input form, results page, shared-link preview)

## What works today

| Feature | Status |
|---|---|
| Multi-line workload form, persisted across reloads (localStorage) | Done |
| Deterministic cost engine (downgrade, caching, batch, routing, 20% committed) | Done, 12 tests |
| Results page: headline numbers, per-line breakdown, top 3 options, lever chart | Done |
| Honest messaging: <$50/mo "small savings", >$1,000/mo Meterline call-out | Done |
| Shareable URL, no database (the workload lives in the link) + dynamic OG image | Done |
| Plain-English intake: LLM → Zod validation → editable form with "(estimated)" fields, manual fallback | Done (needs `LLM_API_KEY`; works without it) |
| Abuse protection on the LLM endpoint: 1,000-char cap, per-IP rate limit, daily spend cap | Done (in-memory; see ARCHITECTURE.md) |
| Lead capture (Supabase) and emailed report (Resend) | TODO |

Prices for 18 models across 6 providers (Anthropic, OpenAI, Google, Mistral,
DeepSeek, Together) are in `src/data/models.ts` and traced in `PRICING_SOURCES.md`.

## How it works

```mermaid
flowchart LR
  A[Visitor] --> B[Workload form]
  B -->|Zod validation| C[Share URL /r?d=...]
  C --> D[Server: decode + validate]
  D --> E[Cost engine]
  E --> F[Results page]
  C --> G[/api/og image]
```

The engine is plain code. An LLM is only planned for turning free text into the
same validated form fields (never for any maths). Levers apply in this order so
nothing is double-counted, and each is priced on the model chosen before it:

1. **Downgrade**: cheapest model that meets the quality tier for the task
2. **Caching**: repeated prefix at the provider's cache-read price (90% hit rate assumed)
3. **Batch**: the share of traffic that can wait 24h, at the provider's batch discount
4. **Routing**: easy traffic goes to the cheapest acceptable model (per-task split, only for "good enough")
5. **Committed capacity**: Meterline's flat 20% off whatever remains

Per-lever savings sum exactly to total savings (covered by a test).

## Quick start

```bash
git clone https://github.com/tanvi-24c/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
npm run dev        # http://localhost:3000
npm test           # 31 tests
npm run build
```

Environment variables (copy `.env.example` to `.env.local`; never commit secrets):

| Variable | Needed for | Required now? |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | absolute OG image URLs (set to your deployed URL) | recommended |
| `LLM_API_KEY` | plain-English intake (Anthropic key, server only). Without it the form still works | optional |
| `DAILY_LLM_BUDGET_USD` | daily cap for intake calls (default 3) | optional |
| `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` | lead storage | not yet |
| `RESEND_API_KEY` | report emails | not yet |

### Deploy (Vercel)

1. Push to GitHub. 2. vercel.com → Add New → Project → import the repo.
3. Framework preset: Next.js (auto-detected). 4. Add `NEXT_PUBLIC_SITE_URL` once you know the URL, then redeploy.

## Decisions

1. **Waterfall lever order, not independent savings.** Caching a model you are replacing is not a real saving, so every lever is priced on the target model.
2. **The report lives in the URL, not a database.** Reports are shareable and need no backend; the link carries only models, volumes and shares (no email or company). Trade-off: long links, and no edit history.
3. **Gemini 3.8 Flash uses its 2027-01-01 price.** Google's promo ends 2026-12-31 and the tool launches after that.
4. **DeepSeek is priced at peak rates** (off-peak is exactly half), the conservative choice.
5. **Groq is left out rather than guessed.** Its pricing page redirects to the homepage and no official per-model page could be read; Together-hosted open-weight models cover the requirement.
6. **Quality tiers come from one benchmark, and unsourced models are not recommended.** An early version placed models by vendor class and recommended a 99% saving on a chat workload. Tiers now follow the Artificial Analysis Intelligence Index score (`MODEL_TIERS.md`); models without a verified score stay selectable as your current model but are never recommended.

### Cost safety for the AI feature

Set a **monthly spend limit of $5 or less on the API key in the provider console**; that is the real hard cap. The app adds a 1,000-character input cap, a per-IP rate limit and a daily budget reservation, but those live in memory per serverless instance. When any guard trips, the endpoint returns a message and the manual form keeps working.

## Known limitations

- Quality tiers use one benchmark (max-effort scores, read via aggregators); 7 models have no verified score and are not recommended yet.
- Long-context surcharges and Gemini explicit-cache storage fees are not modelled.
- Only the 18 listed models can be selected as "current model".
- Prices change often; see "checked on" dates in `PRICING_SOURCES.md`.

- The estimate assumes the same token counts on the recommended model. Reasoning models can use several times more output tokens (Artificial Analysis reports Claude Haiku 5.5 at max effort using about 162k output tokens per benchmark task), so real savings can be lower than list-price maths.

## Docs

`ARCHITECTURE.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `TESTS.md`. Still to write: `BUILD_LOG.md`,
`RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`,
`CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, `METRICS.md`.

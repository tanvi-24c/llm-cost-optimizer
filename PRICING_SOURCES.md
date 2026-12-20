# Pricing sources

All prices are USD per 1M tokens. Checked dates are the dates a human re-opened
the link. **Re-open each link before submitting and fix any drift.**

## Anthropic
- Claude Fable 5.2: input $8 / output $40 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Opus 5.5: input $4 / output $20 — same URL — checked 2026-12-16
- Claude Sonnet 5.5: input $2 / output $10 — same URL — checked 2026-12-16
- Claude Haiku 5.5: input $0.10 / output $0.50 (prompts <=100k) — same URL — checked 2026-12-16
- Prompt caching: 5-min write = 1.25x input; read: Fable $0.20, Opus $0.20, Sonnet $0.10, Haiku $0.01 — same URL — checked 2026-12-16
- Batch: 50% off input and output — same URL — checked 2026-12-16

## OpenAI (short context, <=272K input tokens; long context costs more, not modelled)
- GPT-6.3 Astra: input $8 / output $40; cached read $0.40; 30m write $10; batch $4 / $20 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.2 Sol: input $2 / output $10; cached read $0.10; 30m write $2.50; batch $1 / $5 — same URL — checked 2026-12-16
- GPT-6 Luna: input $0.10 / output $0.50; cached read $0.01; 30m write $0.125; batch $0.05 / $0.25 — same URL — checked 2026-12-16
- Not in the engine yet (exist on the page): GPT-6.1 Terra $1 / $5, and older GPT-5.x, GPT-4.1, GPT-4o families.

## Google Gemini
- Gemini 4 Argon: input $4 / output $20 (from 2026-12-01; was $2 / $10 before); implicit cache read $0.20; batch $2 / $10 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 3.8 Flash: promo $0.75 / $3.75 until 2026-12-31, then **$1.50 / $7.50 from 2027-01-01 (used in engine)**; cache read $0.15 (2027); batch half — same URL — checked 2026-12-16
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50; cache read $0.03; batch $0.15 / $1.25 — same URL — checked 2026-12-16
- Explicit-cache storage fees (e.g. $1.00 per 1M tokens per hour) exist for Flash models and are not modelled.

## Mistral
- Mistral Large 3: input $0.50 / output $1.50; cached input $0.05 — https://docs.mistral.ai/models/pricing — checked 2026-12-16
- Mistral Medium 3.5: input $1.50 / output $7.50; cached input $0.15 — same URL — checked 2026-12-16
- Ministral 3 3B: input $0.10 / output $0.10; cached input $0.01 — same URL — checked 2026-12-16
- Batch: 50% off — https://mistral.ai/pricing — checked 2026-12-16 (**confirm on the live page**)
- Open question: Mistral Large 4 appears at $0.7 / $2.1 on docs.mistral.ai/inference/pricing but a third party reports $1.36 / $4.18 (regular) after a launch promo. Not in the engine until confirmed.

## DeepSeek (PEAK rates; off-peak is exactly half)
- DeepSeek V4 Pro (deepseek-v4-pro): cache miss $1.32 / cache hit $0.044 / output $3.96 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- DeepSeek V4.1 Flash (deepseek-flash): cache miss $0.30 / cache hit $0.006 / output $1.20 — same URL — checked 2026-12-16
- Peak hours: 01:00-04:00 and 06:00-10:00 UTC, Mon-Fri. No batch API listed. Only two models, so no "mid" tier.

## Together AI (hosted open-weight, serverless, standard region)
- Meta Muse Spark Open 816B: input $1.25 / output $4.25; cached input $0.15 — https://docs.together.ai/docs/serverless/models — checked 2026-12-16
- Z.ai GLM-5.3: input $1.26 / output $3.96; cached input $0.234 — same URL — checked 2026-12-16
- Z.ai GLM-5.3 Flash: input $0.15 / output $0.50; cached input $0.03 — same URL — checked 2026-12-16
- US-only inference costs 1.25x; not modelled. Batch discount not modelled (no official source read).
- The catalog currently lists no Llama models; verify the open-weight licence of each model above on its model card.

## Groq
Not included. groq.com/pricing redirects to the homepage and no official per-model price page could be read. Per-model rates live in the GroqCloud docs (console.groq.com/docs/models); add Groq only after reading that page directly.

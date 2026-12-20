# Model quality tiers

**Status: PROVISIONAL. Benchmark links are not yet attached.** The assignment
requires a public benchmark, leaderboard or provider-doc link behind every
placement. Until those are added, treat every recommendation as an estimate.

Tiers: **1 = frontier**, **2 = strong**, **3 = capable / cheap**. A user's
quality requirement sets the worst tier we may recommend:
"must stay frontier" = tier 1, "good enough" = tier 1-2, "cheapest that works" = tier 1-3.

## How placement works today

Each model is put in a class using the vendor's own positioning (flagship / mid / small),
then a per-task rule turns the class into a tier (`src/data/tiers.ts`):

| Task | Flagship | Mid | Small |
|---|---|---|---|
| Classification / extraction | 1 | 1 | 2 |
| Summarisation | 1 | 2 | 3 |
| Chat | 1 | 2 | 3 |
| RAG / Q&A | 1 | 2 | 3 |
| Code generation | 1 | 2 | not recommended |
| Agentic / multi-step | 1 | 2 | not recommended |

Easy tasks (classification) let a mid model count as tier 1; hard tasks (code,
agentic) never recommend a small model.

## Class of each model

| Model | Class | Source for placement |
|---|---|---|
| Claude Fable 5.2, Claude Opus 5.5 | flagship | TODO benchmark link |
| Claude Sonnet 5.5 | mid | TODO |
| Claude Haiku 5.5 | small | TODO |
| GPT-6.3 Astra | flagship | TODO |
| GPT-6.2 Sol | mid | TODO |
| GPT-6 Luna | small | TODO |
| Gemini 4 Argon | flagship | TODO |
| Gemini 3.8 Flash | mid | TODO |
| Gemini 3.5 Flash-Lite | small | TODO |
| Mistral Large 3, Mistral Medium 3.5 | mid | TODO |
| Ministral 3 3B | small | TODO |
| DeepSeek V4 Pro | flagship | TODO |
| DeepSeek V4.1 Flash | small (DeepSeek's smaller model) | TODO |
| Muse Spark Open 816B | flagship | TODO |
| GLM-5.3 | mid | TODO |
| GLM-5.3 Flash | small | TODO |

## Where judgment was used (and may be wrong)

- Mistral Large 3 is classed "mid" because it is priced far below the other
  flagships; a benchmark may justify a different placement.
- DeepSeek V4.1 Flash was first classed "mid" and produced a 99% saving on a
  chat workload, which is not credible. It is now "small".
- A cheap model can look "good enough" on a price basis alone. Benchmarks per
  task type are the fix and are the main open item in this file.

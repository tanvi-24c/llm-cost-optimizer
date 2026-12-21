# Model quality tiers

Tiers: **1 = frontier**, **2 = strong**, **3 = capable / cheap**. A user's quality requirement
sets the worst tier we may recommend: "must stay frontier" = tier 1, "good enough" = tier 1-2,
"cheapest that works" = tier 1-3. Code: `src/data/tiers.ts`.

## One benchmark, one rule

Every placement uses the **Artificial Analysis (AA) Intelligence Index**, an independent composite
of multiple evaluations, so each model has a number and a link instead of an opinion.

- Leaderboard: https://artificialanalysis.ai/leaderboards/models?deprecation=all
- Methodology: https://artificialanalysis.ai/methodology/intelligence-benchmarking
- Index v5.1 announcement (scores about 3 points lower than v5.0 on average, ordering of the top models unchanged): https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1

**Rule (score to base tier):** 50 or more = tier 1, 30-49 = tier 2, 15-29 = tier 3, below 15 = not recommended.
**Per-task judgment:** classification/extraction counts one tier better (easy task); code and agentic never use tier 3 (hard tasks).

## Evidence

| Model | AA score used | Tier (chat) | Source / note |
|---|---|---|---|
| Claude Fable 5.2 | 65.0 | 1 | AA index v5 #1, December 2026 (read via benchmarkalmanac.com) |
| GPT-6.3 Astra | ~64 | 1 | AA article, 2026-12-11: "1 point behind Claude Fable 5.2". **Estimate from the headline, not a measured score** |
| Claude Opus 5.5 | 59 | 1 | AA index v5 (read via llminfo.org) |
| GPT-6.2 Sol | 57 | 1 | AA index v5 (read via llmleaderboard.com) |
| Claude Sonnet 5.5 | 54.2 | 1 | AA v5.0 snapshot 2026-11-03, max effort (read via atlas.village.dev) |
| Gemini 4 Argon | 50.4 | 1 | AA v5.0 snapshot 2026-11-03, high effort. Borderline: the v5.1 shift could move it to tier 2 |
| Claude Haiku 5.5 | 36.5 | 2 | AA v5.x, max effort (modelcap.ai, AA's own Haiku article) |
| DeepSeek V4.1 Flash | 31.2 | 2 | AA v5.1 (llmleaderboard.com) |
| Gemini 3.8 Flash | 30.7 | 2 | AA v5.0.2. Borderline: could fall to tier 3 |
| GPT-6 Luna | 27.9 | 3 | AA v5.x, max effort |
| Gemini 3.5 Flash-Lite | 11.7 | none | AA v5.0. Too low to recommend |

Scores are for **maximum reasoning effort**, which is also the most expensive way to run these models.
A cheaper effort setting scores lower. Most scores were read from sites that republish the AA
leaderboard, not from AA's own page, and index versions differ (v5.0, v5.0.2, v5.1).
**Re-open the AA leaderboard before relying on any number here.**

## Models with no verified score: not recommended

Mistral Large 3, Mistral Medium 3.5, Ministral 3 3B, DeepSeek V4 Pro, Meta Muse Spark Open 816B,
Z.ai GLM-5.3 and GLM-5.3 Flash. I found no AA score I could verify for them, so the engine will not
recommend them. They remain selectable as a user's **current** model and their prices are in the engine.
Adding a verified score for any of them in `AA_SCORES` makes it eligible immediately.

## Where judgment was used (and may be wrong)

- The 50 / 30 / 15 thresholds are mine; they are chosen to separate the observed clusters (frontier 50-65, small 28-37), not derived from AA.
- AA measures general intelligence, not each task type. A model's rank on a classification task can differ.
- The classification and code/agentic adjustments are judgment, not benchmark results.
- "Good enough" cannot be verified by a benchmark for a user's own data; the app tells users to test on their own examples.
- The first version of this table placed models by vendor class (flagship / mid / small) and produced non-credible savings (for example a 99% saving on chat). The data showed why: Gemini 3.5 Flash-Lite scores 11.7 and Gemini 3.8 Flash scores about 31, far below Sonnet 5.5 at 54.

- **Token use is not modelled.** Scores are for max reasoning effort, where models also use many more output tokens. The engine assumes the user's own token counts stay the same, so real savings can be lower than list-price maths suggests.

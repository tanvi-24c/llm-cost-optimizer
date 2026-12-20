# Tests

Run everything: `npm test` (Vitest). CI (`.github/workflows/ci.yml`) also runs lint, type-check and build on every push to `main`.
Tests use synthetic fixture models where prices matter, so they do not break when real prices change.

## `tests/engine.test.ts` (12): cost engine

1. computes baseline monthly cost from per-token prices
2. downgrades to the cheapest model meeting the quality requirement
3. never recommends a model below the required tier
4. keeps the current model and reports zero downgrade when already cheapest
5. applies cache read pricing to the repeated prefix only
6. applies batch discount only to the batchable share
7. **does NOT double-count: caching is priced on the recommended model, not the replaced one**
8. lever savings sum exactly to total savings (waterfall, no overlap)
9. applies the 20% committed discount last, on the post-lever cost
10. does not route when the user must stay frontier
11. verdicts are honest about small or zero savings and flag Meterline for large ones
12. aggregates a multi-line workload

## `tests/options.test.ts` (4): real data sanity

13. every model has a unique id, an https source and a check date
14. ranks at most 3 options, cheapest first, none below the required tier
15. an expensive frontier chat line gets real, non-negative savings
16. the cheapest model never reports invented savings from a downgrade

## `tests/schema.test.ts` (5): workload validation and share URLs

17. accepts a valid line
18. rejects shares outside 0..1 and negative volumes
19. rejects hallucinated models, unknown tasks and wrong types
20. rejects empty or oversized workloads
21. round-trips through the share URL and rejects tampered links

## `tests/intake.test.ts` (7): LLM output validation and abuse protection

22. accepts a valid answer, including JSON wrapped in prose and code fences
23. rejects non-JSON and truncated output instead of guessing
24. rejects hallucinated models, impossible shares and unknown "inferred" flags
25. defaults "inferred" to empty when the model omits it
26. the prompt lists every real model id and tells the model to ignore embedded instructions
27. rate limiter blocks after the limit and recovers after the window
28. spend cap refuses once the daily budget is reserved and resets next UTC day

Total: 28 tests (10 on lever logic in the engine, 5 on LLM-output validation).

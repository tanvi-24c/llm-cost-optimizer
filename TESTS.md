# Tests

Run everything: npm test (Vitest). CI (.github/workflows/ci.yml) also runs lint, type-check and build on every push to main.
Tests use synthetic fixture models where prices matter, so they do not break when real prices change.

## tests/engine.test.ts (12): cost engine

1. computes baseline monthly cost from per-token prices
2. downgrades to the cheapest model meeting the quality requirement
3. never recommends a model below the required tier
4. keeps the current model and reports zero downgrade when already cheapest
5. applies cache read pricing to the repeated prefix only
6. applies batch discount only to the batchable share
7. does NOT double-count: caching is priced on the recommended model, not the replaced one
8. lever savings sum exactly to total savings (waterfall, no overlap)
9. applies the 20% committed discount last, on the post-lever cost
10. does not route when the user must stay frontier
11. verdicts are honest about small or zero savings and flag Meterline for large ones
12. aggregates a multi-line workload

## tests/options.test.ts (7): real data sanity and evidence-based tiers

13. every model has a unique id, an https source and a check date
14. ranks at most 3 options, cheapest first, none below the required tier
15. an expensive frontier chat line gets real, non-negative savings
16. the cheapest model never reports invented savings from a downgrade
17. a model without a verified benchmark score is never recommended
18. tier follows the score: a ~12-score model is never recommended, a 65-score model is tier 1
19. small models are never recommended for code or agentic work

## tests/schema.test.ts (5): workload validation and share URLs

20. accepts a valid line
21. rejects shares outside 0..1 and negative volumes
22. rejects hallucinated models, unknown tasks and wrong types
23. rejects empty or oversized workloads
24. round-trips through the share URL and rejects tampered links

## tests/intake.test.ts (7): LLM output validation and abuse protection

25. accepts a valid answer, including JSON wrapped in prose and code fences
26. rejects non-JSON and truncated output instead of guessing
27. rejects hallucinated models, impossible shares and unknown "inferred" flags
28. defaults "inferred" to empty when the model omits it
29. the prompt lists every real model id and tells the model to ignore embedded instructions
30. rate limiter blocks after the limit and recovers after the window
31. spend cap refuses once the daily budget is reserved and resets next UTC day

Total: 31 tests (10 on lever logic in the engine, 5 on LLM-output validation).).

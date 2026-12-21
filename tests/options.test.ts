import { describe, expect, it } from "vitest";
import { MODELS } from "@/data/models";
import { TIERS } from "@/data/tiers";
import { analyseWorkload, rankOptions } from "@/lib/engine/engine";
import type { WorkloadLine } from "@/lib/engine/types";

const line: WorkloadLine = {
  modelId: "anthropic/fable-5.2", requestsPerMonth: 40000, inputTokens: 1500, outputTokens: 300,
  task: "chat", quality: "good_enough", repeatedPrefixShare: 0.6, batchableShare: 0,
};

describe("real data sanity", () => {
  it("every model has a unique id and a source with a check date", () => {
    expect(new Set(MODELS.map((m) => m.id)).size).toBe(MODELS.length);
    for (const m of MODELS) { expect(m.sourceUrl).toMatch(/^https:\/\//); expect(m.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
  });
  it("ranks at most 3 options, cheapest first, none below the required tier", () => {
    const opts = rankOptions(line, MODELS, TIERS);
    expect(opts.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < opts.length; i++) expect(opts[i]!.monthly).toBeGreaterThanOrEqual(opts[i - 1]!.monthly);
    expect(opts.every((o) => o.tier <= 2)).toBe(true);
  });
  it("an expensive frontier chat line gets real, non-negative savings", () => {
    const w = analyseWorkload([line], MODELS, TIERS);
    expect(w.monthlySavings).toBeGreaterThan(0);
    expect(w.optimisedMonthly).toBeLessThan(w.currentMonthly);
  });
  it("the cheapest model on the list never reports invented savings from a downgrade", () => {
    const cheapest = analyseWorkload([{ ...line, modelId: "mistral/ministral-3-3b", quality: "cheapest" }], MODELS, TIERS);
    expect(cheapest.results[0]!.savings.downgrade).toBe(0);
  });
});

describe("tiers are evidence-based", () => {
  it("a model without a verified benchmark score is never recommended", () => {
    for (const id of ["mistral/large-3", "together/glm-5.3", "deepseek/v4-pro"]) {
      expect(Object.keys(TIERS[id] ?? {})).toHaveLength(0);
    }
  });
  it("tier follows the score: a ~12-score model is never recommended; a 65-score model is tier 1", () => {
    expect(Object.keys(TIERS["google/gemini-3.5-flash-lite"] ?? {})).toHaveLength(0);
    expect(TIERS["anthropic/fable-5.2"]?.chat).toBe(1);
  });
  it("small models are never recommended for code or agentic work", () => {
    expect(TIERS["openai/gpt-6-luna"]?.code).toBeUndefined();
    expect(TIERS["openai/gpt-6-luna"]?.agentic).toBeUndefined();
  });
});

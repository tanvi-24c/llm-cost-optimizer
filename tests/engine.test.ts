import { describe, expect, it } from "vitest";
import { analyseLine, analyseWorkload, monthlyCost, verdict } from "@/lib/engine/engine";
import type { ModelPricing, TierTable, WorkloadLine } from "@/lib/engine/types";

// Synthetic fixtures: tests must not depend on real, changing prices.
const mk = (id: string, i: number, o: number, over: Partial<ModelPricing> = {}): ModelPricing => ({
  id, provider: "T", name: id, inputPerM: i, outputPerM: o,
  cacheReadPerM: i * 0.1, cacheWritePerM: i * 1.25, batchDiscount: 0.5,
  sourceUrl: "x", checkedOn: "2026-01-01", ...over,
});
const BIG = mk("big", 10, 50), MID = mk("mid", 2, 10), SMALL = mk("small", 0.1, 0.5);
const MODELS = [BIG, MID, SMALL];
const TIERS: TierTable = {
  big: { chat: 1, classification: 1 }, mid: { chat: 2, classification: 1 },
  small: { chat: 3, classification: 2 },
};
const line = (o: Partial<WorkloadLine> = {}): WorkloadLine => ({
  modelId: "big", requestsPerMonth: 1_000_000, inputTokens: 1000, outputTokens: 200,
  task: "chat", quality: "cheapest", repeatedPrefixShare: 0, batchableShare: 0, ...o,
});

describe("cost engine", () => {
  it("computes baseline monthly cost from per-token prices", () => {
    // 1M req * (1000*10 + 200*50)/1e6 = 1M * 0.02 = 20,000
    expect(monthlyCost(BIG, line())).toBeCloseTo(20_000, 6);
  });

  it("downgrades to the cheapest model meeting the quality requirement", () => {
    expect(analyseLine(line({ quality: "good_enough" }), MODELS, TIERS).recommendedModelId).toBe("mid");
    expect(analyseLine(line({ quality: "cheapest" }), MODELS, TIERS).recommendedModelId).toBe("small");
  });

  it("never recommends a model below the required tier", () => {
    const r = analyseLine(line({ task: "classification", quality: "frontier" }), MODELS, TIERS);
    expect(r.recommendedModelId).toBe("mid"); // small is tier 2 here, not allowed
  });

  it("keeps the current model and reports zero downgrade when already cheapest", () => {
    const r = analyseLine(line({ modelId: "small" }), MODELS, TIERS);
    expect(r.recommendedModelId).toBe("small");
    expect(r.savings.downgrade).toBe(0);
  });

  it("applies cache read pricing to the repeated prefix only", () => {
    const l = line({ modelId: "mid", quality: "frontier", task: "chat", repeatedPrefixShare: 0.8 });
    const base = monthlyCost(MID, l);
    const cached = monthlyCost(MID, l, { cache: true });
    expect(cached).toBeLessThan(base);
    // output cost untouched
    const outputOnly = 1_000_000 * (200 * 10) / 1e6;
    expect(base - cached).toBeLessThan(base - outputOnly);
  });

  it("applies batch discount only to the batchable share", () => {
    const l = line({ batchableShare: 0.25 });
    expect(monthlyCost(BIG, l, { batch: true })).toBeCloseTo(20_000 * (1 - 0.25 * 0.5), 6);
  });

  it("does NOT double-count: caching is priced on the recommended model, not the replaced one", () => {
    const l = line({ quality: "cheapest", repeatedPrefixShare: 0.9 });
    const r = analyseLine(l, MODELS, TIERS);
    expect(r.recommendedModelId).toBe("small");
    // caching saving must equal the saving on SMALL, far below what BIG caching would give
    const onSmall = monthlyCost(SMALL, l) - monthlyCost(SMALL, l, { cache: true });
    const onBig = monthlyCost(BIG, l) - monthlyCost(BIG, l, { cache: true });
    expect(r.savings.caching).toBeCloseTo(onSmall, 6);
    expect(r.savings.caching).toBeLessThan(onBig / 10);
  });

  it("lever savings sum exactly to total savings (waterfall, no overlap)", () => {
    const l = line({ quality: "good_enough", repeatedPrefixShare: 0.6, batchableShare: 0.5 });
    const r = analyseLine(l, MODELS, TIERS);
    const sum = Object.values(r.savings).reduce((s, v) => s + v, 0);
    expect(sum).toBeCloseTo(r.currentMonthly - r.optimisedMonthly, 6);
    expect(Object.values(r.savings).every((v) => v >= -1e-9)).toBe(true);
  });

  it("applies the 20% committed discount last, on the post-lever cost", () => {
    const r = analyseLine(line({ modelId: "small" }), MODELS, TIERS);
    expect(r.optimisedMonthly).toBeCloseTo(r.afterLever.routing * 0.8, 6);
  });

  it("does not route when the user must stay frontier", () => {
    const r = analyseLine(line({ task: "classification", quality: "frontier" }), MODELS, TIERS);
    expect(r.routedToModelId).toBeNull();
  });
});

describe("verdicts", () => {
  it("is honest about small or zero savings and flags Meterline for large ones", () => {
    expect(verdict(0)).toBe("efficient");
    expect(verdict(30)).toBe("small");
    expect(verdict(500)).toBe("meaningful");
    expect(verdict(1500)).toBe("meterline");
  });
  it("aggregates a multi-line workload", () => {
    const w = analyseWorkload([line(), line({ modelId: "mid" })], MODELS, TIERS);
    expect(w.annualSavings).toBeCloseTo(w.monthlySavings * 12, 6);
  });
});

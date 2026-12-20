import type {
  Assumptions, LeverName, LineResult, ModelPricing, TierTable, WorkloadLine,
} from "./types";

/**
 * Documented assumptions (surfaced in the UI and in MODEL_TIERS.md / README):
 * - cacheHitRate: 90% of cacheable tokens hit; the rest pay the write price.
 * - committedDiscount: Meterline's flat 20% off list price, applied LAST.
 * - easyShareByTask: share of traffic a small model can handle. Judgement calls,
 *   deliberately conservative for code and agentic work.
 */
export const DEFAULT_ASSUMPTIONS: Assumptions = {
  cacheHitRate: 0.9,
  committedDiscount: 0.2,
  easyShareByTask: {
    classification: 0.7, chat: 0.5, summarisation: 0.4,
    rag: 0.4, code: 0.2, agentic: 0.15,
  },
};

const MAX_TIER = { frontier: 1, good_enough: 2, cheapest: 3 } as const;

/** Cost of one month on one model, with optional cache + batch levers. */
export function monthlyCost(
  m: ModelPricing,
  line: Pick<WorkloadLine, "requestsPerMonth" | "inputTokens" | "outputTokens"> &
    Partial<Pick<WorkloadLine, "repeatedPrefixShare" | "batchableShare">>,
  opts: { cache?: boolean; batch?: boolean; a?: Assumptions } = {},
): number {
  const a = opts.a ?? DEFAULT_ASSUMPTIONS;
  const { requestsPerMonth: n, inputTokens: inT, outputTokens: outT } = line;
  let inputCostPerReq = (inT * m.inputPerM) / 1e6;

  if (opts.cache && m.cacheReadPerM !== null) {
    const p = line.repeatedPrefixShare ?? 0;
    const read = m.cacheReadPerM;
    const write = m.cacheWritePerM ?? m.inputPerM;
    const cachedPerM = a.cacheHitRate * read + (1 - a.cacheHitRate) * write;
    const withCache =
      (inT * (1 - p) * m.inputPerM + inT * p * cachedPerM) / 1e6;
    inputCostPerReq = Math.min(inputCostPerReq, withCache); // never worse
  }
  let cost = n * (inputCostPerReq + (outT * m.outputPerM) / 1e6);

  if (opts.batch && m.batchDiscount !== null) {
    const b = line.batchableShare ?? 0;
    cost *= 1 - b * m.batchDiscount;
  }
  return cost;
}

function candidates(line: WorkloadLine, models: ModelPricing[], tiers: TierTable) {
  const max = MAX_TIER[line.quality];
  return models.filter((m) => {
    const t = tiers[m.id]?.[line.task];
    return t !== undefined && t <= max;
  });
}

const cheapestBy = (ms: ModelPricing[], line: WorkloadLine) =>
  [...ms].sort(
    (x, y) => monthlyCost(x, line) - monthlyCost(y, line) || x.id.localeCompare(y.id),
  )[0];

/**
 * Lever order, and why:
 * 1. downgrade  - picks the target model. Every later lever is priced on the
 *                 TARGET, so we never credit caching on a model we replaced.
 * 2. caching    - on the target; reduces input cost only.
 * 3. batch      - on the post-cache cost; Anthropic documents these stack.
 * 4. routing    - blends easy traffic onto the cheapest acceptable model,
 *                 with that model's own cache/batch levers, so no overlap.
 * 5. committed  - flat % off whatever remains (Meterline's discount).
 */
export function analyseLine(
  line: WorkloadLine,
  models: ModelPricing[],
  tiers: TierTable,
  a: Assumptions = DEFAULT_ASSUMPTIONS,
): LineResult {
  const current = models.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);
  const currentMonthly = monthlyCost(current, line, { a });

  // 1. downgrade
  const cheapest = cheapestBy(candidates(line, models, tiers), line);
  let target = current;
  if (cheapest && monthlyCost(cheapest, line, { a }) < currentMonthly) target = cheapest;
  const c1 = monthlyCost(target, line, { a });

  // 2. caching, 3. batch (on the target)
  const c2 = monthlyCost(target, line, { cache: true, a });
  const c3 = monthlyCost(target, line, { cache: true, batch: true, a });

  // 4. routing (only for "good enough": frontier must not be diluted, and
  //    "cheapest" is already on the cheapest acceptable model)
  let c4 = c3;
  let routedTo: ModelPricing | null = null;
  let routedShare = 0;
  if (line.quality === "good_enough") {
    const small = cheapestBy(
      models.filter((m) => tiers[m.id]?.[line.task] !== undefined), line,
    );
    const r = a.easyShareByTask[line.task];
    if (small && small.id !== target.id) {
      const smallCost = monthlyCost(small, line, { cache: true, batch: true, a });
      const blended = (1 - r) * c3 + r * smallCost;
      if (blended < c3) { c4 = blended; routedTo = small; routedShare = r; }
    }
  }

  // 5. committed capacity
  const c5 = c4 * (1 - a.committedDiscount);

  const afterLever: Record<LeverName, number> = {
    downgrade: c1, caching: c2, batch: c3, routing: c4, committed: c5,
  };
  return {
    currentMonthly,
    recommendedModelId: target.id,
    afterLever,
    savings: {
      downgrade: currentMonthly - c1, caching: c1 - c2, batch: c2 - c3,
      routing: c3 - c4, committed: c4 - c5,
    },
    optimisedMonthly: c5,
    routedToModelId: routedTo?.id ?? null,
    routedShare,
  };
}

export type Verdict = "efficient" | "small" | "meaningful" | "meterline";

/** Honest messaging thresholds from the brief: <$50 small, >$1,000 Meterline. */
export function verdict(monthlySavings: number): Verdict {
  if (monthlySavings <= 0) return "efficient";
  if (monthlySavings < 50) return "small";
  if (monthlySavings > 1000) return "meterline";
  return "meaningful";
}

export function analyseWorkload(
  lines: WorkloadLine[], models: ModelPricing[], tiers: TierTable,
  a: Assumptions = DEFAULT_ASSUMPTIONS,
) {
  const results = lines.map((l) => analyseLine(l, models, tiers, a));
  const sum = (f: (r: LineResult) => number) => results.reduce((s, r) => s + f(r), 0);
  const currentMonthly = sum((r) => r.currentMonthly);
  const optimisedMonthly = sum((r) => r.optimisedMonthly);
  const monthlySavings = currentMonthly - optimisedMonthly;
  return {
    results, currentMonthly, optimisedMonthly, monthlySavings,
    annualSavings: monthlySavings * 12, verdict: verdict(monthlySavings),
  };
}

export interface Option {
  model: ModelPricing;
  tier: number;
  monthly: number;
}

/** Top options for a line: every acceptable model priced with cache + batch levers. */
export function rankOptions(
  line: WorkloadLine, models: ModelPricing[], tiers: TierTable,
  a: Assumptions = DEFAULT_ASSUMPTIONS, n = 3,
): Option[] {
  return candidates(line, models, tiers)
    .map((model) => ({
      model,
      tier: tiers[model.id]?.[line.task] ?? 3,
      monthly: monthlyCost(model, line, { cache: true, batch: true, a }),
    }))
    .sort((x, y) => x.monthly - y.monthly || x.model.id.localeCompare(y.model.id))
    .slice(0, n);
}

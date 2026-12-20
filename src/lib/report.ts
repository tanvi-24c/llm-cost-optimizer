import { MODELS } from "@/data/models";
import { TIERS } from "@/data/tiers";
import { analyseWorkload, rankOptions, DEFAULT_ASSUMPTIONS } from "@/lib/engine/engine";
import type { LeverName } from "@/lib/engine/types";
import type { Line } from "@/lib/schema";

export const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const nameOf = (id: string) => MODELS.find((m) => m.id === id)?.name ?? id;
const TIER_NAME = { 1: "Frontier", 2: "Strong", 3: "Capable" } as const;

export function buildReport(lines: Line[]) {
  const w = analyseWorkload(lines, MODELS, TIERS);
  const levers: Record<LeverName, number> = { downgrade: 0, caching: 0, batch: 0, routing: 0, committed: 0 };
  const rows = lines.map((line, i) => {
    const r = w.results[i]!;
    (Object.keys(levers) as LeverName[]).forEach((k) => { levers[k] += r.savings[k]; });
    const saved = r.currentMonthly - r.optimisedMonthly;
    const switched = r.recommendedModelId !== line.modelId;
    const reason = switched
      ? `Switch to ${nameOf(r.recommendedModelId)}: it meets your "${line.quality.replace("_", " ")}" bar for ${line.task} and costs less per request.`
      : saved > 0.5
        ? `You are already on the cheapest acceptable model; the savings come from caching, batch and routing.`
        : `Already efficient for this requirement. We would not invent savings here.`;
    const options = rankOptions(line, MODELS, TIERS).map((o) => ({
      name: o.model.name, provider: o.model.provider, tier: TIER_NAME[o.tier as 1 | 2 | 3],
      monthly: o.monthly, per1k: o.model.inputPerM, out: o.model.outputPerM,
    }));
    return {
      label: line.label || `Line ${i + 1}`, current: nameOf(line.modelId),
      recommended: nameOf(r.recommendedModelId), currentMonthly: r.currentMonthly,
      optimised: r.optimisedMonthly, saved, reason, options,
      routed: r.routedToModelId ? `${Math.round(r.routedShare * 100)}% of easy traffic to ${nameOf(r.routedToModelId)}` : null,
    };
  });
  return { ...w, levers, rows, assumptions: DEFAULT_ASSUMPTIONS };
}

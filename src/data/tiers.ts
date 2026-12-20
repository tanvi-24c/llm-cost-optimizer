import type { QualityTier, TaskType, TierTable } from "@/lib/engine/types";
import { MODELS } from "./models";

/**
 * PROVISIONAL quality tiers (1 = frontier, 2 = strong, 3 = capable/cheap).
 * Placement uses each vendor's own positioning of the model (flagship / mid /
 * small) plus a per-task rule. It is judgement, not a benchmark result.
 * Every placement still needs a public benchmark link in MODEL_TIERS.md.
 */
type Class = "flagship" | "mid" | "small";

const CLASS_OF: Record<string, Class> = {
  "anthropic/fable-5.2": "flagship", "anthropic/opus-5.5": "flagship",
  "anthropic/sonnet-5.5": "mid", "anthropic/haiku-5.5": "small",
  "openai/gpt-6.3-astra": "flagship", "openai/gpt-6.2-sol": "mid", "openai/gpt-6-luna": "small",
  "google/gemini-4-argon": "flagship", "google/gemini-3.8-flash": "mid",
  "google/gemini-3.5-flash-lite": "small",
  "mistral/large-3": "mid", "mistral/medium-3.5": "mid", "mistral/ministral-3-3b": "small",
  "deepseek/v4-pro": "flagship", "deepseek/v4.1-flash": "small",
  "together/muse-spark-open-816b": "flagship", "together/glm-5.3": "mid",
  "together/glm-5.3-flash": "small",
};

/** undefined = not recommended for that task. Easy tasks let smaller classes rank higher. */
const RULE: Record<TaskType, Record<Class, QualityTier | undefined>> = {
  classification: { flagship: 1, mid: 1, small: 2 },
  summarisation: { flagship: 1, mid: 2, small: 3 },
  chat: { flagship: 1, mid: 2, small: 3 },
  rag: { flagship: 1, mid: 2, small: 3 },
  code: { flagship: 1, mid: 2, small: undefined },
  agentic: { flagship: 1, mid: 2, small: undefined },
};

export const TIERS: TierTable = Object.fromEntries(
  MODELS.map((m) => {
    const cls = CLASS_OF[m.id];
    const row: Partial<Record<TaskType, QualityTier>> = {};
    for (const task of Object.keys(RULE) as TaskType[]) {
      const t = cls ? RULE[task][cls] : undefined;
      if (t !== undefined) row[task] = t;
    }
    return [m.id, row];
  }),
);

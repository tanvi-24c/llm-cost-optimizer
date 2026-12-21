import type { QualityTier, TaskType, TierTable } from "@/lib/engine/types";
import { MODELS } from "./models";

/**
 * Quality tiers come from ONE public benchmark: the Artificial Analysis (AA)
 * Intelligence Index, so every placement has a number and a source.
 * See MODEL_TIERS.md for the sources, the rule and where judgment was used.
 *
 * A model with no verified score is NOT recommended (it can still be chosen as
 * the user's current model). Unsourced recommendations would be guesses.
 */
export const AA_SCORES: Record<string, { score: number; note: string }> = {
  "anthropic/fable-5.2": { score: 65.0, note: "AA index v5, #1 (Dec 2026)" },
  "anthropic/opus-5.5": { score: 59, note: "AA index v5" },
  "anthropic/sonnet-5.5": { score: 54.2, note: "AA v5.0 snapshot 2026-11-03, max effort" },
  "anthropic/haiku-5.5": { score: 36.5, note: "AA v5.x, max effort" },
  "openai/gpt-6.3-astra": { score: 64.0, note: "AA article 2026-12-11: ~1 point behind Fable 5.2 (estimate from headline)" },
  "openai/gpt-6.2-sol": { score: 57, note: "AA index v5 (via llmleaderboard.com)" },
  "openai/gpt-6-luna": { score: 27.9, note: "AA v5.x, max effort" },
  "google/gemini-4-argon": { score: 50.4, note: "AA v5.0 snapshot 2026-11-03, high effort" },
  "google/gemini-3.8-flash": { score: 30.7, note: "AA v5.0.2" },
  "google/gemini-3.5-flash-lite": { score: 11.7, note: "AA v5.0, reasoning" },
  "deepseek/v4.1-flash": { score: 31.2, note: "AA v5.1" },
};

/** Base tier from the score: 1 = frontier (>=50), 2 = strong (30-49), 3 = capable (15-29). Below 15: none. */
function baseTier(score: number): QualityTier | undefined {
  if (score >= 50) return 1;
  if (score >= 30) return 2;
  if (score >= 15) return 3;
  return undefined;
}

/** Judgment per task: easy tasks count one tier better; hard tasks never use tier 3. */
function forTask(base: QualityTier | undefined, task: TaskType): QualityTier | undefined {
  if (base === undefined) return undefined;
  if (task === "classification") return Math.max(1, base - 1) as QualityTier;
  if ((task === "code" || task === "agentic") && base === 3) return undefined;
  return base;
}

const TASKS: TaskType[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];

export const TIERS: TierTable = Object.fromEntries(
  MODELS.map((m) => {
    const s = AA_SCORES[m.id];
    const row: Partial<Record<TaskType, QualityTier>> = {};
    if (s) {
      for (const t of TASKS) {
        const v = forTask(baseTier(s.score), t);
        if (v !== undefined) row[t] = v;
      }
    }
    return [m.id, row];
  }),
);

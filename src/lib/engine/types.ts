export type TaskType =
  | "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type QualityRequirement = "frontier" | "good_enough" | "cheapest";
/** 1 = frontier, 2 = strong, 3 = capable/cheap. Lower is better. */
export type QualityTier = 1 | 2 | 3;

export interface ModelPricing {
  id: string;
  provider: string;
  name: string;
  /** USD per 1M tokens */
  inputPerM: number;
  outputPerM: number;
  /** null = provider offers no prompt caching for this model */
  cacheReadPerM: number | null;
  /** null = no separate write fee (billed at base input) */
  cacheWritePerM: number | null;
  /** fraction off for batch, e.g. 0.5. null = no batch API */
  batchDiscount: number | null;
  sourceUrl: string;
  checkedOn: string; // YYYY-MM-DD
}

/** modelId -> task -> tier. Missing = model not recommended for that task. */
export type TierTable = Record<string, Partial<Record<TaskType, QualityTier>>>;

export interface WorkloadLine {
  label?: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  /** 0..1 share of input tokens that is a repeated prefix */
  repeatedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24h */
  batchableShare: number;
}

export type LeverName = "downgrade" | "caching" | "batch" | "routing" | "committed";

export interface LineResult {
  currentMonthly: number;
  recommendedModelId: string;
  /** cost after each lever, applied in order */
  afterLever: Record<LeverName, number>;
  /** sequential (waterfall) savings; sums to currentMonthly - optimisedMonthly */
  savings: Record<LeverName, number>;
  optimisedMonthly: number;
  routedToModelId: string | null;
  routedShare: number;
}

export interface Assumptions {
  cacheHitRate: number;
  committedDiscount: number;
  easyShareByTask: Record<TaskType, number>;
}

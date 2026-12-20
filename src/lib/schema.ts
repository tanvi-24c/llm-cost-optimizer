import { z } from "zod";
import { MODELS } from "@/data/models";

const ids = MODELS.map((m) => m.id) as [string, ...string[]];
export const TASKS = [
  "chat", "classification", "summarisation", "code", "rag", "agentic",
] as const;
export const QUALITIES = ["frontier", "good_enough", "cheapest"] as const;

/** Single source of truth: validates form state, share URLs and LLM intake output. */
export const LineSchema = z.object({
  label: z.string().max(80).optional(),
  modelId: z.enum(ids),
  requestsPerMonth: z.number().finite().min(0).max(1e10),
  inputTokens: z.number().finite().min(0).max(2_000_000),
  outputTokens: z.number().finite().min(0).max(2_000_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});
export const WorkloadSchema = z.array(LineSchema).min(1).max(10);
export type Line = z.infer<typeof LineSchema>;

export const parseWorkload = (input: unknown) => WorkloadSchema.safeParse(input);

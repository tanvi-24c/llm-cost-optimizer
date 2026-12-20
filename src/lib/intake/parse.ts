import { z } from "zod";
import { LineSchema } from "@/lib/schema";

export const INFERABLE = [
  "modelId", "requestsPerMonth", "inputTokens", "outputTokens",
  "task", "quality", "repeatedPrefixShare", "batchableShare",
] as const;

export const IntakeLineSchema = LineSchema.extend({
  inferred: z.array(z.enum(INFERABLE)).default([]),
});
export const IntakeSchema = z.object({ lines: z.array(IntakeLineSchema).min(1).max(10) });
export type IntakeLine = z.infer<typeof IntakeLineSchema>;

/** LLMs wrap JSON in prose or code fences; pull out the first {...} object. */
export function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("no JSON object found");
  return JSON.parse(text.slice(start, end + 1));
}

export type IntakeResult =
  | { ok: true; lines: IntakeLine[] }
  | { ok: false; reason: string };

/** Never trust model output: parse, then validate against the same schema as the form. */
export function parseIntake(text: string): IntakeResult {
  let raw: unknown;
  try { raw = extractJson(text); } catch { return { ok: false, reason: "not_json" }; }
  const r = IntakeSchema.safeParse(raw);
  return r.success ? { ok: true, lines: r.data.lines } : { ok: false, reason: "schema_invalid" };
}

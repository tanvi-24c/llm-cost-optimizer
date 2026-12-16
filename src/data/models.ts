import type { ModelPricing } from "@/lib/engine/types";

const ANTHROPIC_URL = "https://platform.claude.com/docs/en/about-claude/pricing";
const CHECKED = "2026-12-15";

/**
 * Every entry must trace to an official page listed in PRICING_SOURCES.md.
 * Anthropic: 5-min cache write = 1.25x input, batch = 50% off input+output.
 * TODO (Day 1-2): OpenAI, Google, Mistral, DeepSeek, Groq/Together. Do NOT
 * add a provider until its numbers are read from its official pricing page.
 */
export const MODELS: ModelPricing[] = [
  { id: "anthropic/fable-5.2", provider: "Anthropic", name: "Claude Fable 5.2",
    inputPerM: 8, outputPerM: 40, cacheWritePerM: 10, cacheReadPerM: 0.2,
    batchDiscount: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED },
  { id: "anthropic/opus-5.5", provider: "Anthropic", name: "Claude Opus 5.5",
    inputPerM: 4, outputPerM: 20, cacheWritePerM: 5, cacheReadPerM: 0.2,
    batchDiscount: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED },
  { id: "anthropic/sonnet-5.5", provider: "Anthropic", name: "Claude Sonnet 5.5",
    inputPerM: 2, outputPerM: 10, cacheWritePerM: 2.5, cacheReadPerM: 0.1,
    batchDiscount: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED },
  // Prices for prompts <=100k tokens; >100k is $0.50/$2.50 (not modelled yet).
  { id: "anthropic/haiku-5.5", provider: "Anthropic", name: "Claude Haiku 5.5",
    inputPerM: 0.1, outputPerM: 0.5, cacheWritePerM: 0.125, cacheReadPerM: 0.01,
    batchDiscount: 0.5, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED },
];

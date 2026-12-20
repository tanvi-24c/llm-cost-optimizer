import type { ModelPricing } from "@/lib/engine/types";

const ANTHROPIC_URL = "https://platform.claude.com/docs/en/about-claude/pricing";
const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
const GOOGLE_URL = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL_URL = "https://docs.mistral.ai/models/pricing";
const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing";
const TOGETHER_URL = "https://docs.together.ai/docs/serverless/models";
const CHECKED = "2026-12-16";

/**
 * Every entry must trace to an official page listed in PRICING_SOURCES.md.
 * Anthropic: 5-min cache write = 1.25x input, batch = 50% off input+output.
 * OpenAI: cache write = "30m write" rate; batch = 50% off (short context <=272K).
 * Google: implicit caching only for Argon (no write fee, no storage fee).
 *   Flash prices below are the 2027-01-01 rates (promo ends 2026-12-31), because
 *   the tool launches after that date. Explicit-cache storage fees are NOT modelled.
 * Mistral: cached input = 10% of input, no write fee; batch = 50% off.
 *   Mistral Large 4 is NOT included: official docs and third parties disagree
 *   ($0.7/$2.1 vs $1.36/$4.18, launch promo). Resolve before adding.
 * DeepSeek: PEAK rates used (off-peak is half). Auto caching, no write fee,
 *   no batch API listed. Only two models exist, so there is no "mid" tier.
 * Together (open-weight, serverless catalog): cached input listed, no write fee.
 *   Batch discount NOT modelled (only third-party sources mention "up to 50%").
 *   Verify each model's open-weight licence on its model card before claiming it.
 *   Groq is intentionally absent: groq.com/pricing now redirects to the homepage
 *   and no official per-model page could be read.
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

  // --- OpenAI (short context, <=272K input tokens) ---
  { id: "openai/gpt-6.3-astra", provider: "OpenAI", name: "GPT-6.3 Astra",
    inputPerM: 8, outputPerM: 40, cacheWritePerM: 10, cacheReadPerM: 0.4,
    batchDiscount: 0.5, sourceUrl: OPENAI_URL, checkedOn: CHECKED },
  { id: "openai/gpt-6.2-sol", provider: "OpenAI", name: "GPT-6.2 Sol",
    inputPerM: 2, outputPerM: 10, cacheWritePerM: 2.5, cacheReadPerM: 0.1,
    batchDiscount: 0.5, sourceUrl: OPENAI_URL, checkedOn: CHECKED },
  { id: "openai/gpt-6-luna", provider: "OpenAI", name: "GPT-6 Luna",
    inputPerM: 0.1, outputPerM: 0.5, cacheWritePerM: 0.125, cacheReadPerM: 0.01,
    batchDiscount: 0.5, sourceUrl: OPENAI_URL, checkedOn: CHECKED },

  // --- Google Gemini ---
  { id: "google/gemini-4-argon", provider: "Google", name: "Gemini 4 Argon",
    inputPerM: 4, outputPerM: 20, cacheWritePerM: null, cacheReadPerM: 0.2,
    batchDiscount: 0.5, sourceUrl: GOOGLE_URL, checkedOn: CHECKED },
  { id: "google/gemini-3.8-flash", provider: "Google", name: "Gemini 3.8 Flash",
    inputPerM: 1.5, outputPerM: 7.5, cacheWritePerM: null, cacheReadPerM: 0.15,
    batchDiscount: 0.5, sourceUrl: GOOGLE_URL, checkedOn: CHECKED },
  { id: "google/gemini-3.5-flash-lite", provider: "Google", name: "Gemini 3.5 Flash-Lite",
    inputPerM: 0.3, outputPerM: 2.5, cacheWritePerM: null, cacheReadPerM: 0.03,
    batchDiscount: 0.5, sourceUrl: GOOGLE_URL, checkedOn: CHECKED },

  // --- Mistral ---
  { id: "mistral/large-3", provider: "Mistral", name: "Mistral Large 3",
    inputPerM: 0.5, outputPerM: 1.5, cacheWritePerM: null, cacheReadPerM: 0.05,
    batchDiscount: 0.5, sourceUrl: MISTRAL_URL, checkedOn: CHECKED },
  { id: "mistral/medium-3.5", provider: "Mistral", name: "Mistral Medium 3.5",
    inputPerM: 1.5, outputPerM: 7.5, cacheWritePerM: null, cacheReadPerM: 0.15,
    batchDiscount: 0.5, sourceUrl: MISTRAL_URL, checkedOn: CHECKED },
  { id: "mistral/ministral-3-3b", provider: "Mistral", name: "Ministral 3 3B",
    inputPerM: 0.1, outputPerM: 0.1, cacheWritePerM: null, cacheReadPerM: 0.01,
    batchDiscount: 0.5, sourceUrl: MISTRAL_URL, checkedOn: CHECKED },

  // --- DeepSeek (peak rates) ---
  { id: "deepseek/v4-pro", provider: "DeepSeek", name: "DeepSeek V4 Pro",
    inputPerM: 1.32, outputPerM: 3.96, cacheWritePerM: null, cacheReadPerM: 0.044,
    batchDiscount: null, sourceUrl: DEEPSEEK_URL, checkedOn: CHECKED },
  { id: "deepseek/v4.1-flash", provider: "DeepSeek", name: "DeepSeek V4.1 Flash",
    inputPerM: 0.3, outputPerM: 1.2, cacheWritePerM: null, cacheReadPerM: 0.006,
    batchDiscount: null, sourceUrl: DEEPSEEK_URL, checkedOn: CHECKED },

  // --- Together AI (hosted open-weight models) ---
  { id: "together/muse-spark-open-816b", provider: "Together (open-weight)", name: "Meta Muse Spark Open 816B",
    inputPerM: 1.25, outputPerM: 4.25, cacheWritePerM: null, cacheReadPerM: 0.15,
    batchDiscount: null, sourceUrl: TOGETHER_URL, checkedOn: CHECKED },
  { id: "together/glm-5.3", provider: "Together (open-weight)", name: "Z.ai GLM-5.3",
    inputPerM: 1.26, outputPerM: 3.96, cacheWritePerM: null, cacheReadPerM: 0.234,
    batchDiscount: null, sourceUrl: TOGETHER_URL, checkedOn: CHECKED },
  { id: "together/glm-5.3-flash", provider: "Together (open-weight)", name: "Z.ai GLM-5.3 Flash",
    inputPerM: 0.15, outputPerM: 0.5, cacheWritePerM: null, cacheReadPerM: 0.03,
    batchDiscount: null, sourceUrl: TOGETHER_URL, checkedOn: CHECKED },
];

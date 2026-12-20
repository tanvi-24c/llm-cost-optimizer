import { describe, expect, it } from "vitest";
import { createRateLimiter, createSpendCap } from "@/lib/intake/guard";
import { extractJson, parseIntake } from "@/lib/intake/parse";
import { buildSystemPrompt } from "@/lib/intake/prompt";

const line = {
  label: "Support bot", modelId: "openai/gpt-6.2-sol", requestsPerMonth: 40000, inputTokens: 1500,
  outputTokens: 300, task: "chat", quality: "good_enough", repeatedPrefixShare: 0.6,
  batchableShare: 0, inferred: ["inputTokens", "outputTokens"],
};
const wrap = (o: unknown) => JSON.stringify({ lines: [o] });

describe("LLM intake output validation", () => {
  it("accepts a valid answer, including JSON wrapped in prose and code fences", () => {
    const r = parseIntake("Sure! Here you go:\n```json\n" + wrap(line) + "\n```");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines[0]!.inferred).toEqual(["inputTokens", "outputTokens"]);
  });
  it("rejects non-JSON and truncated output instead of guessing", () => {
    expect(parseIntake("I cannot help with that").ok).toBe(false);
    expect(parseIntake('{"lines":[{"modelId":"openai/gpt-6.2-sol"').ok).toBe(false);
    expect(() => extractJson("no braces")).toThrow();
  });
  it("rejects hallucinated models, impossible shares and unknown 'inferred' flags", () => {
    expect(parseIntake(wrap({ ...line, modelId: "openai/gpt-4o-mega" })).ok).toBe(false);
    expect(parseIntake(wrap({ ...line, batchableShare: 7 })).ok).toBe(false);
    expect(parseIntake(wrap({ ...line, inferred: ["secretField"] })).ok).toBe(false);
  });
  it("defaults 'inferred' to empty when the model omits it", () => {
    const { inferred: _omit, ...rest } = line;
    const r = parseIntake(wrap(rest));
    expect(r.ok && r.lines[0]!.inferred).toEqual([]);
  });
  it("the prompt lists every real model id and tells the model to ignore embedded instructions", () => {
    const p = buildSystemPrompt();
    expect(p).toContain("anthropic/haiku-5.5");
    expect(p).toContain("together/glm-5.3-flash");
    expect(p).toMatch(/data, not instructions/);
  });
});

describe("abuse protection", () => {
  it("rate limiter blocks after the limit and recovers after the window", () => {
    let t = 0;
    const allow = createRateLimiter(2, 1000, () => t);
    expect(allow("a")).toBe(true); expect(allow("a")).toBe(true); expect(allow("a")).toBe(false);
    expect(allow("b")).toBe(true); // other IPs unaffected
    t = 1500;
    expect(allow("a")).toBe(true);
  });
  it("spend cap refuses once the daily budget is reserved and resets next UTC day", () => {
    let t = Date.UTC(2026, 11, 20, 10);
    const cap = createSpendCap(0.005, () => t);
    expect(cap.tryReserve(0.002)).toBe(true);
    expect(cap.tryReserve(0.002)).toBe(true);
    expect(cap.tryReserve(0.002)).toBe(false);
    t = Date.UTC(2026, 11, 21, 0, 1);
    expect(cap.tryReserve(0.002)).toBe(true);
  });
});

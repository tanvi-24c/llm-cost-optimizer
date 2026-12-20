import { describe, expect, it } from "vitest";
import { parseWorkload } from "@/lib/schema";
import { decodeWorkload, encodeWorkload } from "@/lib/codec";

const good = {
  modelId: "openai/gpt-6.2-sol", requestsPerMonth: 1000, inputTokens: 500, outputTokens: 100,
  task: "chat", quality: "good_enough", repeatedPrefixShare: 0.5, batchableShare: 0,
};

describe("workload validation (also guards LLM intake output)", () => {
  it("accepts a valid line", () => {
    expect(parseWorkload([good]).success).toBe(true);
  });
  it("rejects shares outside 0..1 and negative volumes", () => {
    expect(parseWorkload([{ ...good, repeatedPrefixShare: 1.5 }]).success).toBe(false);
    expect(parseWorkload([{ ...good, requestsPerMonth: -1 }]).success).toBe(false);
  });
  it("rejects hallucinated models, unknown tasks and wrong types", () => {
    expect(parseWorkload([{ ...good, modelId: "openai/gpt-99" }]).success).toBe(false);
    expect(parseWorkload([{ ...good, task: "poetry" }]).success).toBe(false);
    expect(parseWorkload([{ ...good, inputTokens: "lots" }]).success).toBe(false);
  });
  it("rejects empty or oversized workloads", () => {
    expect(parseWorkload([]).success).toBe(false);
    expect(parseWorkload(Array(11).fill(good)).success).toBe(false);
  });
  it("round-trips through the share URL and rejects tampered links", () => {
    const parsed = parseWorkload([good]);
    if (!parsed.success) throw new Error("fixture invalid");
    expect(decodeWorkload(encodeWorkload(parsed.data))).toEqual(parsed.data);
    expect(decodeWorkload("not-base64!!")).toBeNull();
    expect(decodeWorkload(undefined)).toBeNull();
  });
});

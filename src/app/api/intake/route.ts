import { NextResponse } from "next/server";
import { createRateLimiter, createSpendCap } from "@/lib/intake/guard";
import { parseIntake } from "@/lib/intake/parse";
import { buildSystemPrompt, INTAKE_MODEL, MAX_INPUT_CHARS } from "@/lib/intake/prompt";

export const maxDuration = 20;

const limiter = createRateLimiter(5, 10 * 60 * 1000); // 5 calls / 10 min / IP
const cap = createSpendCap(Number(process.env.DAILY_LLM_BUDGET_USD ?? 3));
const WORST_CASE_COST_USD = 0.002; // generous upper bound for one call (haiku-class, <=3k in, 800 out)
const FALLBACK = "AI intake is unavailable right now. Please fill in the form below, everything still works without it.";

const fail = (status: number, message: string) =>
  NextResponse.json({ ok: false, fallback: true, message }, { status });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!limiter(ip)) return fail(429, "Too many requests. Please try again in a few minutes or use the form.");

  let text = "";
  try { text = String(((await req.json()) as { text?: unknown }).text ?? "").trim(); }
  catch { return fail(400, "Could not read your request."); }
  if (!text) return fail(400, "Describe your workload first.");
  if (text.length > MAX_INPUT_CHARS) return fail(413, `Please keep it under ${MAX_INPUT_CHARS} characters.`);

  const key = process.env.LLM_API_KEY;
  if (!key) return fail(503, FALLBACK);
  if (!cap.tryReserve(WORST_CASE_COST_USD)) return fail(503, "Today's free AI intake quota is used up. Please use the form.");

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 12_000);
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", signal: ctl.signal,
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: INTAKE_MODEL, max_tokens: 800, system: buildSystemPrompt(),
        messages: [{ role: "user", content: text }],
      }),
    });
    if (!res.ok) return fail(502, FALLBACK);
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const out = data.content?.find((c) => c.type === "text")?.text ?? "";
    const parsed = parseIntake(out);
    if (!parsed.ok) return fail(502, "We could not read the AI's answer reliably. Please fill in the form.");
    return NextResponse.json({ ok: true, lines: parsed.lines });
  } catch {
    return fail(504, FALLBACK);
  } finally {
    clearTimeout(timer);
  }
}

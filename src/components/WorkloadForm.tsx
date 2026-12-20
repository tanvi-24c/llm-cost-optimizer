"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MODELS } from "@/data/models";
import { encodeWorkload } from "@/lib/codec";
import { parseWorkload, TASKS, QUALITIES, type Line } from "@/lib/schema";

const KEY = "llm-cost-optimizer:form:v1";
const blank = (): Line => ({
  modelId: "openai/gpt-6.3-astra", requestsPerMonth: 40000, inputTokens: 1500,
  outputTokens: 300, task: "chat", quality: "good_enough",
  repeatedPrefixShare: 0.6, batchableShare: 0,
});
const TASK_LABEL: Record<string, string> = {
  chat: "Chat", classification: "Classification / extraction", summarisation: "Summarisation",
  code: "Code generation", rag: "RAG / Q&A", agentic: "Agentic / multi-step",
};
const QUALITY_LABEL: Record<string, string> = {
  frontier: "Must stay frontier", good_enough: "Good enough is fine", cheapest: "Cheapest that works",
};
const providers = [...new Set(MODELS.map((m) => m.provider))];

export default function WorkloadForm() {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([blank()]);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        const p = parseWorkload(JSON.parse(saved));
        if (p.success) setLines(p.data);
      }
    } catch { /* storage unavailable: start from defaults */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignore */ }
  }, [lines, loaded]);

  const update = (i: number, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const num = (v: string) => (v === "" ? 0 : Number(v));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = parseWorkload(lines);
    if (!p.success) {
      setError("Some values are out of range. Check tokens (max 2M), shares (0-100%) and volumes.");
      return;
    }
    setError(null);
    router.push(`/r?d=${encodeWorkload(p.data)}`);
  }

  return (
    <form onSubmit={submit} aria-label="LLM workload">
      {lines.map((l, i) => (
        <fieldset key={i} className="card" style={{ border: "1px solid var(--line)" }}>
          <legend><strong>Workload line {i + 1}</strong></legend>
          <div className="grid">
            <div>
              <label htmlFor={`label${i}`}>Name (optional)</label>
              <input id={`label${i}`} value={l.label ?? ""} maxLength={80}
                onChange={(e) => update(i, { label: e.target.value })} placeholder="Support bot" />
            </div>
            <div>
              <label htmlFor={`model${i}`}>Current model</label>
              <select id={`model${i}`} value={l.modelId} onChange={(e) => update(i, { modelId: e.target.value })}>
                {providers.map((p) => (
                  <optgroup key={p} label={p}>
                    {MODELS.filter((m) => m.provider === p).map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`req${i}`}>Requests / month</label>
              <input id={`req${i}`} type="number" min={0} inputMode="numeric" value={l.requestsPerMonth}
                onChange={(e) => update(i, { requestsPerMonth: num(e.target.value) })} />
            </div>
            <div>
              <label htmlFor={`in${i}`}>Avg input tokens</label>
              <input id={`in${i}`} type="number" min={0} inputMode="numeric" value={l.inputTokens}
                onChange={(e) => update(i, { inputTokens: num(e.target.value) })} />
            </div>
            <div>
              <label htmlFor={`out${i}`}>Avg output tokens</label>
              <input id={`out${i}`} type="number" min={0} inputMode="numeric" value={l.outputTokens}
                onChange={(e) => update(i, { outputTokens: num(e.target.value) })} />
            </div>
            <div>
              <label htmlFor={`task${i}`}>Task type</label>
              <select id={`task${i}`} value={l.task} onChange={(e) => update(i, { task: e.target.value as Line["task"] })}>
                {TASKS.map((t) => <option key={t} value={t}>{TASK_LABEL[t]}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={`q${i}`}>Quality requirement</label>
              <select id={`q${i}`} value={l.quality} onChange={(e) => update(i, { quality: e.target.value as Line["quality"] })}>
                {QUALITIES.map((q) => <option key={q} value={q}>{QUALITY_LABEL[q]}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={`p${i}`}>Repeated prefix (% of input)</label>
              <input id={`p${i}`} type="number" min={0} max={100} value={Math.round(l.repeatedPrefixShare * 100)}
                onChange={(e) => update(i, { repeatedPrefixShare: Math.min(100, num(e.target.value)) / 100 })} />
            </div>
            <div>
              <label htmlFor={`b${i}`}>Can wait 24h (% of requests)</label>
              <input id={`b${i}`} type="number" min={0} max={100} value={Math.round(l.batchableShare * 100)}
                onChange={(e) => update(i, { batchableShare: Math.min(100, num(e.target.value)) / 100 })} />
            </div>
          </div>
          {lines.length > 1 && (
            <p><button type="button" className="ghost" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}>
              Remove line {i + 1}</button></p>
          )}
        </fieldset>
      ))}
      <div className="row">
        <button type="button" className="ghost" disabled={lines.length >= 10}
          onClick={() => setLines((ls) => [...ls, blank()])}>+ Add another workload</button>
        <button type="submit">Calculate my savings</button>
      </div>
      {error && <p role="alert" className="err">{error}</p>}
    </form>
  );
}

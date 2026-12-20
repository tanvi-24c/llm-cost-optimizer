"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MODELS } from "@/data/models";
import { encodeWorkload } from "@/lib/codec";
import { parseWorkload, TASKS, QUALITIES, type Line } from "@/lib/schema";
import { MAX_INPUT_CHARS } from "@/lib/intake/prompt";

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
const EXAMPLE = "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

export default function WorkloadForm() {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([blank()]);
  const [inferred, setInferred] = useState<string[][]>([[]]);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [aiMsg, setAiMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        const p = parseWorkload(JSON.parse(saved));
        if (p.success) { setLines(p.data); setInferred(p.data.map(() => [])); }
      }
    } catch { /* storage unavailable: start from defaults */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignore */ }
  }, [lines, loaded]);

  const update = (i: number, patch: Partial<Line>) => {
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
    setInferred((inf) => inf.map((f, j) => (j === i ? f.filter((k) => !(k in patch)) : f)));
  };
  const num = (v: string) => (v === "" ? 0 : Number(v));
  const isInf = (i: number, k: keyof Line) => inferred[i]?.includes(k) ?? false;
  const lab = (i: number, k: keyof Line, t: string) => (isInf(i, k) ? `${t} (estimated)` : t);
  const cls = (i: number, k: keyof Line) => (isInf(i, k) ? "inferred" : undefined);
  const anyInferred = inferred.some((f) => f.length > 0);

  async function runIntake() {
    setBusy(true); setAiMsg(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string; lines?: (Line & { inferred: string[] })[] };
      if (!res.ok || !data.ok || !data.lines) {
        setAiMsg(data.message ?? "AI intake failed. Please use the form below.");
        return;
      }
      setLines(data.lines.map(({ inferred: _i, ...l }) => l));
      setInferred(data.lines.map((l) => l.inferred));
      setAiMsg("Done. Review every field below, especially the ones marked (estimated), then calculate.");
    } catch {
      setAiMsg("AI intake failed. Please use the form below, everything still works.");
    } finally { setBusy(false); }
  }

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
    <>
      <section className="card" aria-labelledby="intake-h">
        <h2 id="intake-h">Describe your workload in plain English</h2>
        <label htmlFor="intake">Optional. We fill the form for you, you review it before any cost is calculated.</label>
        <textarea id="intake" rows={3} maxLength={MAX_INPUT_CHARS} value={text}
          onChange={(e) => setText(e.target.value)} placeholder={EXAMPLE} />
        <div className="row">
          <button type="button" onClick={runIntake} disabled={busy || text.trim().length < 10}>
            {busy ? "Reading…" : "Fill the form from my description"}</button>
          <button type="button" className="ghost" onClick={() => setText(EXAMPLE)}>Use example</button>
          <span className="note">{text.length}/{MAX_INPUT_CHARS}</span>
        </div>
        {aiMsg && <p role="status" className="note">{aiMsg}</p>}
      </section>

      <form onSubmit={submit} aria-label="LLM workload">
        {anyInferred && <p role="status" className="banner warn">Fields marked “(estimated)” were inferred by AI, not stated by you. Please check them.</p>}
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
                <label htmlFor={`model${i}`}>{lab(i, "modelId", "Current model")}</label>
                <select id={`model${i}`} className={cls(i, "modelId")} value={l.modelId} onChange={(e) => update(i, { modelId: e.target.value })}>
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
                <label htmlFor={`req${i}`}>{lab(i, "requestsPerMonth", "Requests / month")}</label>
                <input id={`req${i}`} className={cls(i, "requestsPerMonth")} type="number" min={0} inputMode="numeric" value={l.requestsPerMonth}
                  onChange={(e) => update(i, { requestsPerMonth: num(e.target.value) })} />
              </div>
              <div>
                <label htmlFor={`in${i}`}>{lab(i, "inputTokens", "Avg input tokens")}</label>
                <input id={`in${i}`} className={cls(i, "inputTokens")} type="number" min={0} inputMode="numeric" value={l.inputTokens}
                  onChange={(e) => update(i, { inputTokens: num(e.target.value) })} />
              </div>
              <div>
                <label htmlFor={`out${i}`}>{lab(i, "outputTokens", "Avg output tokens")}</label>
                <input id={`out${i}`} className={cls(i, "outputTokens")} type="number" min={0} inputMode="numeric" value={l.outputTokens}
                  onChange={(e) => update(i, { outputTokens: num(e.target.value) })} />
              </div>
              <div>
                <label htmlFor={`task${i}`}>{lab(i, "task", "Task type")}</label>
                <select id={`task${i}`} className={cls(i, "task")} value={l.task} onChange={(e) => update(i, { task: e.target.value as Line["task"] })}>
                  {TASKS.map((t) => <option key={t} value={t}>{TASK_LABEL[t]}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor={`q${i}`}>{lab(i, "quality", "Quality requirement")}</label>
                <select id={`q${i}`} className={cls(i, "quality")} value={l.quality} onChange={(e) => update(i, { quality: e.target.value as Line["quality"] })}>
                  {QUALITIES.map((q) => <option key={q} value={q}>{QUALITY_LABEL[q]}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor={`p${i}`}>{lab(i, "repeatedPrefixShare", "Repeated prefix (% of input)")}</label>
                <input id={`p${i}`} className={cls(i, "repeatedPrefixShare")} type="number" min={0} max={100} value={Math.round(l.repeatedPrefixShare * 100)}
                  onChange={(e) => update(i, { repeatedPrefixShare: Math.min(100, num(e.target.value)) / 100 })} />
              </div>
              <div>
                <label htmlFor={`b${i}`}>{lab(i, "batchableShare", "Can wait 24h (% of requests)")}</label>
                <input id={`b${i}`} className={cls(i, "batchableShare")} type="number" min={0} max={100} value={Math.round(l.batchableShare * 100)}
                  onChange={(e) => update(i, { batchableShare: Math.min(100, num(e.target.value)) / 100 })} />
              </div>
            </div>
            {lines.length > 1 && (
              <p><button type="button" className="ghost" onClick={() => {
                setLines((ls) => ls.filter((_, j) => j !== i));
                setInferred((inf) => inf.filter((_, j) => j !== i));
              }}>Remove line {i + 1}</button></p>
            )}
          </fieldset>
        ))}
        <div className="row">
          <button type="button" className="ghost" disabled={lines.length >= 10}
            onClick={() => { setLines((ls) => [...ls, blank()]); setInferred((inf) => [...inf, []]); }}>+ Add another workload</button>
          <button type="submit">Calculate my savings</button>
        </div>
        {error && <p role="alert" className="err">{error}</p>}
      </form>
    </>
  );
}

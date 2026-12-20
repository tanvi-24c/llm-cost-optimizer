/** Best-effort abuse guards. In-memory: per serverless instance, resets on cold start.
 *  The real hard cap is the spend limit set on the provider key (see README). */
export function createRateLimiter(limit: number, windowMs: number, now: () => number = Date.now) {
  const hits = new Map<string, number[]>();
  return (key: string): boolean => {
    const t = now();
    const recent = (hits.get(key) ?? []).filter((x) => t - x < windowMs);
    if (recent.length >= limit) { hits.set(key, recent); return false; }
    recent.push(t);
    hits.set(key, recent);
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (v.every((x) => t - x >= windowMs)) hits.delete(k);
    }
    return true;
  };
}

const dayKey = (t: number) => new Date(t).toISOString().slice(0, 10); // UTC day

export function createSpendCap(dailyUsd: number, now: () => number = Date.now) {
  let day = dayKey(now());
  let spent = 0;
  return {
    /** Reserve the worst-case cost of a call BEFORE making it. */
    tryReserve(costUsd: number): boolean {
      const d = dayKey(now());
      if (d !== day) { day = d; spent = 0; }
      if (spent + costUsd > dailyUsd) return false;
      spent += costUsd;
      return true;
    },
    spent: () => spent,
  };
}

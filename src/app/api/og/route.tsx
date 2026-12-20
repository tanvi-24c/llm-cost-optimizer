import { ImageResponse } from "next/og";
import { APP_NAME } from "@/lib/brand";

const clamp = (v: string | null) => Math.min(Math.max(Number(v) || 0, 0), 1e10);
const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const annual = clamp(p.get("a")), monthly = clamp(p.get("m")), current = clamp(p.get("c"));
  const headline = annual > 0 ? `${usd(annual)} / year` : "Already efficient";
  const sub = annual > 0
    ? `${usd(monthly)} saved per month on a ${usd(current)}/month LLM bill`
    : `No big savings found on a ${usd(current)}/month LLM bill`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
        padding: 80, background: "#0e1116", color: "#eef1f6", fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 34, color: "#6ea0ff", display: "flex" }}>{APP_NAME}</div>
        <div style={{ fontSize: 40, marginTop: 40, display: "flex" }}>Potential LLM API savings</div>
        <div style={{ fontSize: 120, fontWeight: 800, color: "#4cd98a", display: "flex" }}>{headline}</div>
        <div style={{ fontSize: 34, color: "#aab3c2", display: "flex" }}>{sub}</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}

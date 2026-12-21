import type { Metadata } from "next";
import Link from "next/link";
import { decodeWorkload } from "@/lib/codec";
import { buildReport, usd } from "@/lib/report";
import { APP_NAME } from "@/lib/brand";

type Props = { searchParams: Promise<{ d?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { d } = await searchParams;
  const lines = decodeWorkload(d);
  if (!lines) return { title: "Report not found" };
  const rep = buildReport(lines);
  const title = rep.verdict === "efficient" || rep.verdict === "small"
    ? "An already-efficient LLM setup"
    : `Could save ${usd(rep.annualSavings)}/year on LLM APIs`;
  const img = `/api/og?m=${Math.round(rep.monthlySavings)}&a=${Math.round(rep.annualSavings)}&c=${Math.round(rep.currentMonthly)}`;
  return {
    title, description: `Current ${usd(rep.currentMonthly)}/mo, optimised ${usd(rep.optimisedMonthly)}/mo.`,
    openGraph: { title, images: [img], type: "article" },
    twitter: { card: "summary_large_image", title, images: [img] },
    robots: { index: false },
  };
}

export default async function Report({ searchParams }: Props) {
  const { d } = await searchParams;
  const lines = decodeWorkload(d);
  if (!lines) {
    return (<><h1>Report not found</h1><p className="sub">This link is invalid or too old.</p>
      <Link className="btn" href="/">Start a new estimate</Link></>);
  }
  const rep = buildReport(lines);
  const maxLever = Math.max(...Object.values(rep.levers), 1);
  const LEVER_LABEL = { downgrade: "Cheaper model", caching: "Prompt caching", batch: "Batch API", routing: "Routing", committed: "Committed capacity" } as const;

  return (
    <>
      <p><Link href="/">← Edit workload</Link></p>
      <h1>Your LLM cost report</h1>
      <section className="hero" aria-label="Headline numbers">
        <div className="card kpi"><small>Current monthly spend</small><div className="big">{usd(rep.currentMonthly)}</div></div>
        <div className="card kpi"><small>Optimised monthly spend</small><div className="big">{usd(rep.optimisedMonthly)}</div></div>
        <div className="card kpi"><small>Annual savings</small><div className="big good">{usd(rep.annualSavings)}</div></div>
      </section>

      {rep.verdict === "meterline" && (
        <div className="banner"><strong>This is a big one: {usd(rep.monthlySavings)}/month.</strong>{" "}
          Meterline sells committed-use capacity at a flat 20% off list and routes each request to the cheapest model that can handle it. The 20% is already counted in the numbers below.
          <p><button disabled>Talk to Meterline (booking opens soon)</button></p></div>
      )}
      {rep.verdict === "meaningful" && (
        <div className="banner">You could save {usd(rep.monthlySavings)}/month. The biggest lever is in the breakdown below.</div>
      )}
      {(rep.verdict === "small" || rep.verdict === "efficient") && (
        <div className="banner warn"><strong>{rep.verdict === "efficient" ? "Your setup already looks efficient." : "Savings here are small."}</strong>{" "}
          We found {usd(Math.max(rep.monthlySavings, 0))}/month, so we will not oversell it. Prices move often; alerts for your stack are coming soon.</div>
      )}

      <section className="card" aria-labelledby="lev"><h2 id="lev">Where the savings come from</h2>
        <div className="bars">
          {(Object.keys(LEVER_LABEL) as (keyof typeof LEVER_LABEL)[]).map((k) => (
            <div className="bar" key={k}>
              <span>{LEVER_LABEL[k]}</span>
              <div className="track" role="img" aria-label={`${LEVER_LABEL[k]} saves ${usd(rep.levers[k])} per month`}>
                <div className="fill" style={{ width: `${Math.max(0, (rep.levers[k] / maxLever) * 100)}%` }} /></div>
              <strong>{usd(rep.levers[k])}</strong>
            </div>
          ))}
        </div>
        <p className="note">Levers are applied in order (model, caching, batch, routing, then the 20% committed discount) so nothing is counted twice.</p>
      </section>

      {rep.rows.map((r, i) => (
        <section className="card" key={i} aria-label={r.label}>
          <h2>{r.label}</h2>
          <p><strong>{r.current}</strong> {usd(r.currentMonthly)}/mo → <strong>{r.recommended}</strong> {usd(r.optimised)}/mo
            {" "}(<span className="good">save {usd(r.saved)}/mo</span>)</p>
          <p>{r.reason}{r.routed ? ` Routing assumption: ${r.routed}.` : ""}</p>
          <div style={{ overflowX: "auto" }}>
            <table>
              <caption className="sr">Top model options for {r.label}</caption>
              <thead><tr><th scope="col">Option</th><th scope="col">Quality tier</th><th scope="col">Price in/out per 1M</th><th scope="col">Est. monthly</th></tr></thead>
              <tbody>{r.options.map((o) => (
                <tr key={o.name}><td>{o.name} <span className="note">({o.provider})</span></td><td>{o.tier}</td>
                  <td>${o.per1k} / ${o.out}</td><td>{usd(o.monthly)}</td></tr>))}</tbody>
            </table>
          </div>
          <p className="note">Option estimates use caching and batch only. The headline figure also includes routing and the 20% committed discount.</p>
        </section>
      ))}

      <p className="note">
        Assumptions: {Math.round(rep.assumptions.cacheHitRate * 100)}% cache hit rate; Meterline committed discount {Math.round(rep.assumptions.committedDiscount * 100)}% flat;
        routing shares by task type are judgement calls; quality tiers follow one benchmark and are not a guarantee for your data. We assume the same token counts on the new model, but reasoning-heavy models can use several times more output tokens, so test on your own traffic before switching. Shared link contains only models, volumes and savings. {APP_NAME} is an estimate, not a quote.
      </p>
      <Link className="btn" href="/">Run another estimate</Link>
    </>
  );
}

# Architecture

## System diagram

```mermaid
flowchart TD
  V[Visitor] --> F[Next.js page: workload form]
  F -->|optional free text| I["POST /api/intake"]
  I --> G{Guards: length, rate limit, spend cap, key present}
  G -->|fail| FB[Fallback message: manual form still works]
  G -->|ok| L[LLM: claude-haiku-5-5]
  L --> P[Zod validation: same LineSchema as the form]
  P -->|invalid| FB
  P -->|valid, with inferred flags| F
  F -->|user reviews and edits, then Calculate| U["/r?d=encoded workload"]
  U --> S[Server component: decode + validate]
  S --> E[Deterministic cost engine]
  E --> R[Results page + metadata]
  R --> O["/api/og: image with savings figure"]
```

## Data flow: plain English to final report

1. The visitor types a description (max 1,000 chars). The browser calls `/api/intake`.
2. The route rejects oversize input, applies a per-IP rate limit, reserves worst-case cost against a daily budget, then calls the LLM with a 12 s timeout.
3. The reply is parsed and validated with the **same Zod schema** the manual form uses. Anything invalid becomes a fallback message.
4. Valid lines fill the form with inferred fields marked "(estimated)". **No cost is calculated until the user reviews and presses Calculate.**
5. The form validates again and navigates to `/r?d=<base64url workload>`. The URL *is* the report.
6. The server decodes and re-validates `d` (tampered or oversized links show "Report not found"), runs the engine and renders the page; `generateMetadata` builds the Open Graph and Twitter tags pointing to `/api/og`, which draws the savings figure.

## Why this stack

- **Next.js + TypeScript on Vercel**: one deployable unit; server components for the report and metadata (needed for link previews), route handlers keep the LLM key on the server, `next/og` draws the share image without a separate service.
- **Zod**: one schema for form, URL and LLM output, so the LLM cannot create states the product does not support.
- **Plain CSS, no UI library**: small bundle, easy to meet accessibility and performance targets.
- **Vitest**: fast pure-function tests; the engine has no framework dependency.
- **No database yet for reports**: the workload is encoded in the link, which removes storage, auth and privacy questions for the public report (it never contains email or company).

## How LLM cost and latency stay bounded

- Only one LLM call type, on a small model, `max_tokens` 800, 1,000-char input, 12 s timeout.
- Per-IP rate limit (5 / 10 min) and a daily budget (`DAILY_LLM_BUDGET_USD`, default $3) that reserves a worst-case $0.002 *before* each call.
- The in-memory limiter and cap are per serverless instance and reset on cold start, so they are best effort. **The hard guarantee is a spend limit set on the provider key itself** (set it to $5 or less in the provider console).
- When the cap is hit, the endpoint returns a message and the manual form keeps working.
- All maths is deterministic and runs in milliseconds with no external calls.

## What I would change for 10,000 reports a day

- Move rate limiting and the daily cap to a shared store (Redis/Upstash or Postgres) so limits hold across instances.
- Store reports in Postgres with short ids (`/r/abc123`) instead of long URLs, and cache the OG images at the edge.
- Put the intake behind a queue-free but cached path: cache results for identical descriptions, and add a bot challenge (Turnstile) on the form.
- Move prices and tiers out of the repo into a versioned table with a scheduled price-checker, since prices change often.
- Add error tracking and metrics (intake success rate, fallback rate, cost per report).

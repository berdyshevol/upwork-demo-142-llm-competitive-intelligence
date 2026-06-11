# Competitive Intel — demo prototype

Upwork demo prototype for: **Senior AI Product Engineer — LLM-Powered Competitive
Intelligence Web App** (casino/betting game rankings).

Next.js (App Router) + TypeScript + Tailwind. No database, no scraping — the
demo proves the three hard parts of the product on seeded data:

## What it proves

1. **Seeded time-series data** — 2 operators (BetOne, LuckyPlay) × 20 ranked
   games × 7 daily snapshots (2026-06-05 → 2026-06-11), hand-scripted so every
   day-over-day shift is a known story (`lib/data.ts`).
2. **Deterministic diff engine** — pure TS module (`lib/diff.ts`) that turns
   two snapshots into structured `{moves, entries, exits, categoryChanges}`.
   Unit-tested on fixtures and on the seeded data.
3. **Traceable AI briefs** — the dashboard ships a precomputed plain-English
   analyst brief generated FROM the diff JSON. Every factual claim is a live
   element linked to its source diff row: hover/click a number and the
   matching rankings row lights up. *Every number traceable to source data.*
4. **BYOK live regeneration (optional)** — Settings (header gear) lets a
   visitor paste their own Anthropic / OpenAI / Google key
   (`localStorage.byok`, browser-only). "Regenerate brief live" calls a route
   handler using the Vercel AI SDK with ONLY the structured diff JSON and a
   hard rule that no number may appear that is not in the input.
   **No server-side keys, no env fallback — the demo never bills anyone but
   the visitor.** A `provider:"mock"` sentinel returns a deterministic brief
   for tests/offline demos.

## Pages

- `/` — rankings dashboard: operator tabs, movement badges (▲N / ▼N / NEW / =),
  click a game for its 7-day SVG trend chart, daily AI brief panel with
  claim→row tracing.
- `/schema` — production time-series data model (snapshots table, indexes,
  partitioning, retention) and why precomputed diffs feed the LLM.

## Run

```bash
pnpm install
pnpm dev          # http://localhost:3000

pnpm build        # production build
pnpm test:unit    # vitest: diff engine + seed data
pnpm test:e2e     # Playwright: behavioural acceptance tests (needs build first)
pnpm test         # both
```

## Out of demo scope (production roadmap)

Real scraping pipeline (scheduled workers, proxy rotation), weekly executive
briefs, alerting, and Hetzner/AWS infrastructure are deliberately out of
scope for this prototype — see `/schema` for how the production data model is
designed to support them.

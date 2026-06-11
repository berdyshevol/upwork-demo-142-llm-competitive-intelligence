export const metadata = {
  title: "Production data model — Competitive Intel",
};

const DDL = `-- One row per (operator, game, day). Append-only: snapshots are immutable facts.
CREATE TABLE ranking_snapshots (
  id            BIGINT GENERATED ALWAYS AS IDENTITY,
  snapshot_date DATE        NOT NULL,
  operator_id   SMALLINT    NOT NULL REFERENCES operators(id),
  game_id       INTEGER     NOT NULL REFERENCES games(id),
  position      SMALLINT    NOT NULL CHECK (position BETWEEN 1 AND 200),
  category      TEXT        NOT NULL,          -- slots | live | table | crash
  provider_id   SMALLINT    NOT NULL REFERENCES providers(id),
  scraped_at    TIMESTAMPTZ NOT NULL,          -- exact scrape time
  source_run_id UUID        NOT NULL,          -- traceability to the scrape run
  PRIMARY KEY (snapshot_date, operator_id, game_id)
) PARTITION BY RANGE (snapshot_date);

-- Monthly partitions keep recent data hot and make retention a DROP, not a DELETE.
CREATE TABLE ranking_snapshots_2026_06
  PARTITION OF ranking_snapshots
  FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');

-- Dominant read path: "operator lobby on day X" (dashboard + diff engine).
-- The PK (snapshot_date, operator_id, game_id) already serves it; this
-- covering index serves position-ordered reads without a sort.
CREATE INDEX idx_snapshots_op_day_pos
  ON ranking_snapshots (operator_id, snapshot_date, position);

-- Per-game trend reads ("show me Golden Pharaoh across 90 days").
CREATE INDEX idx_snapshots_game_day
  ON ranking_snapshots (game_id, snapshot_date);

-- Daily diffs are precomputed once per scrape and stored as JSONB so briefs
-- (LLM input) and the UI read identical, immutable structures.
CREATE TABLE ranking_diffs (
  snapshot_date DATE     NOT NULL,
  operator_id   SMALLINT NOT NULL REFERENCES operators(id),
  diff          JSONB    NOT NULL,  -- {moves, entries, exits, categoryChanges}
  brief_text    TEXT,               -- cached LLM brief, regenerated on demand
  PRIMARY KEY (snapshot_date, operator_id)
);`;

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
      <h2 className="text-sm font-semibold text-slate-100">{title}</h2>
      <div className="mt-2 text-sm leading-relaxed text-slate-400">
        {children}
      </div>
    </section>
  );
}

export default function SchemaPage() {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-lg font-semibold text-slate-100">
          Production time-series data model
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          How the demo&apos;s seeded snapshots map onto a production Postgres
          schema built for daily scrapes, fast diffs and traceable AI briefs.
        </p>
      </header>

      <Section title="Snapshots table (append-only facts)">
        <p>
          Every scrape writes one immutable row per{" "}
          <code className="text-emerald-300">(operator, game, day)</code>.
          Nothing is ever updated in place — diffs, trends and briefs are all
          derived views over the same facts, which is what makes every number
          in a brief traceable back to a source row.
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-relaxed text-slate-300">
          {DDL}
        </pre>
      </Section>

      <Section title="Indexing strategy">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <span className="text-slate-200">PK (date, operator, game)</span>{" "}
            — uniqueness per day plus the natural access path for the diff
            engine (two full-day reads).
          </li>
          <li>
            <span className="text-slate-200">
              (operator, date, position)
            </span>{" "}
            — dashboard lobby reads come back already position-ordered.
          </li>
          <li>
            <span className="text-slate-200">(game, date)</span> — per-game
            trend lines over arbitrary windows without scanning whole days.
          </li>
        </ul>
      </Section>

      <Section title="Retention & partitioning">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Monthly <span className="text-slate-200">range partitions</span> on{" "}
            <code className="text-emerald-300">snapshot_date</code>; retention
            is a metadata-only <code className="text-emerald-300">DROP PARTITION</code>.
          </li>
          <li>
            Raw snapshots: <span className="text-slate-200">13 months hot</span>{" "}
            (full year-over-year comparisons), then archived to object storage
            as Parquet.
          </li>
          <li>
            Precomputed diffs + briefs (<code className="text-emerald-300">ranking_diffs</code>):
            kept indefinitely — they are tiny and power the weekly executive
            briefs.
          </li>
          <li>
            Scale check: 50 operators × 200 games × 365 days ≈ 3.7M rows/year
            of narrow fixed-width rows — comfortably a single Postgres
            instance; no exotic TSDB needed at this stage.
          </li>
        </ul>
      </Section>

      <Section title="Why precomputed diffs feed the LLM">
        <p>
          The LLM never sees raw HTML or full snapshots — only the compact,
          deterministic diff JSON (<code className="text-emerald-300">
            moves / entries / exits / categoryChanges
          </code>
          ). That keeps prompts small, makes briefs reproducible, and lets the
          UI link every claim in a brief to the exact diff row it came from.
        </p>
      </Section>

      <p className="text-xs text-slate-500">
        Production roadmap (out of demo scope): scheduled scraping workers,
        proxy rotation, weekly executive briefs, alerting, Hetzner/AWS
        deployment with Postgres + object storage.
      </p>
    </div>
  );
}

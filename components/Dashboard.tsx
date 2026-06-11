"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DATES,
  LATEST_DATE,
  OPERATORS,
  getSnapshot,
  latestDiff,
  slug,
  trendFor,
  type Operator,
} from "@/lib/data";
import { movementFor, type Diff } from "@/lib/diff";
import { buildBriefSegments } from "@/lib/brief";
import { readByok, type ByokConfig } from "@/lib/byok";
import TrendChart from "@/components/TrendChart";

const PREV_DATE = DATES[DATES.length - 2];

function MovementBadge({ diff, game }: { diff: Diff; game: string }) {
  const m = movementFor(diff, game);
  const styles: Record<string, string> = {
    up: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    down: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    new: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    same: "bg-slate-700/30 text-slate-400 border-slate-600/40",
  };
  const text =
    m.kind === "up"
      ? `▲${m.delta}`
      : m.kind === "down"
        ? `▼${m.delta}`
        : m.kind === "new"
          ? "NEW"
          : "=";
  return (
    <span
      data-testid="movement-badge"
      className={`inline-block min-w-10 rounded border px-1.5 py-0.5 text-center text-xs font-semibold ${styles[m.kind]}`}
    >
      {text}
    </span>
  );
}

export default function Dashboard() {
  const [operator, setOperator] = useState<Operator>("BetOne");
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [pinnedKey, setPinnedKey] = useState<string | null>(null);
  const [byok, setByok] = useState<ByokConfig | null>(null);
  const [liveBrief, setLiveBrief] = useState<string | null>(null);
  const [liveState, setLiveState] = useState<"idle" | "loading" | "error">(
    "idle"
  );
  const [liveError, setLiveError] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setByok(readByok());
    sync();
    window.addEventListener("byok-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("byok-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const snapshot = useMemo(
    () => getSnapshot(operator, LATEST_DATE),
    [operator]
  );
  const diff = useMemo(() => latestDiff(operator, LATEST_DATE), [operator]);
  const briefSegments = useMemo(
    () => buildBriefSegments(operator, LATEST_DATE, diff),
    [operator, diff]
  );
  const trend = useMemo(
    () => (selectedGame ? trendFor(operator, selectedGame) : null),
    [operator, selectedGame]
  );

  const activeKey = hoverKey ?? pinnedKey;

  function switchOperator(op: Operator) {
    setOperator(op);
    setSelectedGame(null);
    setHoverKey(null);
    setPinnedKey(null);
    setLiveBrief(null);
    setLiveState("idle");
    setLiveError(null);
  }

  async function regenerate() {
    if (!byok) return;
    setLiveState("loading");
    setLiveError(null);
    try {
      const res = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: byok.provider,
          apiKey: byok.apiKey,
          model: byok.model,
          operator,
          date: LATEST_DATE,
          diff,
        }),
      });
      const data = (await res.json()) as { brief?: string; error?: string };
      if (!res.ok || !data.brief) {
        throw new Error(data.error ?? `Request failed (${res.status})`);
      }
      setLiveBrief(data.brief);
      setLiveState("idle");
    } catch (err) {
      setLiveState("error");
      setLiveError(err instanceof Error ? err.message : "Request failed");
    }
  }

  const diffRows: Array<{ kind: string; gameKey: string; label: string }> = [
    ...diff.moves.map((m) => ({
      kind: "MOVE",
      gameKey: slug(m.game),
      label: `${m.game}: #${m.from} → #${m.to}`,
    })),
    ...diff.entries.map((e) => ({
      kind: "ENTRY",
      gameKey: slug(e.game),
      label: `${e.game}: entered at #${e.position}`,
    })),
    ...diff.exits.map((x) => ({
      kind: "EXIT",
      gameKey: slug(x.game),
      label: `${x.game}: exited (was #${x.position})`,
    })),
    ...diff.categoryChanges.map((c) => ({
      kind: "CATEGORY",
      gameKey: slug(c.game),
      label: `${c.game}: ${c.from} → ${c.to}`,
    })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-lg font-semibold text-slate-100">
          Game rankings — {LATEST_DATE}
        </h1>
        <span className="text-xs text-slate-500">
          movement vs {PREV_DATE} · top 20 lobby positions
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Operators"
        className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-1"
      >
        {OPERATORS.map((op) => (
          <button
            key={op}
            role="tab"
            aria-selected={operator === op}
            data-testid={`tab-${op}`}
            onClick={() => switchOperator(op)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
              operator === op
                ? "bg-emerald-500/15 text-emerald-300"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {op}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr] items-start">
        {/* Rankings table + trend panel */}
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-slate-800">
            <table data-testid="rankings-table" className="w-full text-sm">
              <thead className="bg-slate-900 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2 w-12">#</th>
                  <th className="px-3 py-2">Game</th>
                  <th className="px-3 py-2">Provider</th>
                  <th className="px-3 py-2">Category</th>
                  <th className="px-3 py-2 w-20">24h</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.map((row) => {
                  const key = slug(row.game);
                  const highlighted = activeKey === key;
                  const selected = selectedGame === row.game;
                  return (
                    <tr
                      key={row.game}
                      data-testid="rank-row"
                      data-game-key={key}
                      data-highlighted={highlighted ? "true" : "false"}
                      onClick={() =>
                        setSelectedGame(selected ? null : row.game)
                      }
                      className={`cursor-pointer border-t border-slate-800/70 transition-colors ${
                        highlighted
                          ? "bg-amber-400/15 ring-1 ring-inset ring-amber-400/50"
                          : selected
                            ? "bg-slate-800/60"
                            : "hover:bg-slate-800/40"
                      }`}
                    >
                      <td className="px-3 py-2 font-mono text-slate-400">
                        {row.position}
                      </td>
                      <td className="px-3 py-2 font-medium text-slate-100">
                        {row.game}
                      </td>
                      <td className="px-3 py-2 text-slate-400">
                        {row.provider}
                      </td>
                      <td className="px-3 py-2">
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-xs text-slate-300">
                          {row.category}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <MovementBadge diff={diff} game={row.game} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500">
            Click any game for its 7-day position trend.
          </p>

          {selectedGame && trend && (
            <section
              data-testid="trend-panel"
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-100">
                  {selectedGame}{" "}
                  <span className="font-normal text-slate-500">
                    — position trend, {DATES[0]} → {LATEST_DATE} ({operator})
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedGame(null)}
                  className="text-slate-500 hover:text-slate-200 text-sm"
                  aria-label="Close trend panel"
                >
                  ✕
                </button>
              </div>
              <div className="mt-3">
                <TrendChart points={trend} />
              </div>
            </section>
          )}
        </div>

        {/* Daily AI brief */}
        <aside
          data-testid="brief-panel"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">
              Daily AI brief — {operator}, {LATEST_DATE}
            </h2>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-slate-400">
              precomputed
            </span>
          </div>

          <p className="text-sm leading-relaxed text-slate-300">
            {briefSegments.map((seg, i) =>
              seg.gameKey ? (
                <span
                  key={i}
                  role="button"
                  tabIndex={0}
                  data-claim-target={seg.gameKey}
                  onMouseEnter={() => setHoverKey(seg.gameKey!)}
                  onMouseLeave={() => setHoverKey(null)}
                  onClick={() =>
                    setPinnedKey((k) =>
                      k === seg.gameKey ? null : seg.gameKey!
                    )
                  }
                  className={`cursor-pointer rounded px-0.5 underline decoration-dotted underline-offset-2 transition-colors ${
                    activeKey === seg.gameKey
                      ? "bg-amber-400/20 text-amber-200 decoration-amber-400"
                      : "text-emerald-300 decoration-emerald-500/60 hover:bg-emerald-500/10"
                  }`}
                >
                  {seg.text}
                </span>
              ) : (
                <span key={i}>{seg.text}</span>
              )
            )}
          </p>
          <p className="text-[11px] text-slate-500">
            Every highlighted claim is linked to its source diff row —
            hover or click to trace the number back to the data.
          </p>

          <details open className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
            <summary className="cursor-pointer text-xs font-medium text-slate-400">
              Source diff rows ({diffRows.length})
            </summary>
            <ul className="mt-2 space-y-1 font-mono text-[11px]">
              {diffRows.map((r, i) => (
                <li
                  key={i}
                  data-diff-row={`${operator}:${r.gameKey}`}
                  data-game-key={r.gameKey}
                  data-highlighted={activeKey === r.gameKey ? "true" : "false"}
                  className={`flex gap-2 rounded px-1.5 py-0.5 ${
                    activeKey === r.gameKey
                      ? "bg-amber-400/15 text-amber-200"
                      : "text-slate-400"
                  }`}
                >
                  <span className="w-16 shrink-0 text-slate-500">{r.kind}</span>
                  <span>{r.label}</span>
                </li>
              ))}
            </ul>
          </details>

          {/* BYOK live regeneration */}
          <div className="border-t border-slate-800 pt-3 space-y-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="regenerate-brief"
                onClick={regenerate}
                disabled={!byok || liveState === "loading"}
                className="rounded-md bg-emerald-500 px-3 py-1.5 text-sm font-medium text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
              >
                {liveState === "loading" ? "Generating…" : "Regenerate brief live"}
              </button>
              {byok && (
                <span className="text-[11px] text-slate-500">
                  via {byok.provider} / {byok.model}
                </span>
              )}
            </div>

            {!byok && (
              <p data-testid="byok-hint" className="text-xs text-slate-500">
                Choose a provider and paste your API key in Settings to enable
                live AI
              </p>
            )}

            {liveState === "error" && liveError && (
              <p className="text-xs text-rose-400">Error: {liveError}</p>
            )}

            {liveBrief && (
              <div
                data-testid="brief-live"
                className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3"
              >
                <p className="mb-1 text-[10px] uppercase tracking-wide text-emerald-400">
                  Live — regenerated with your key
                </p>
                <p className="text-sm leading-relaxed text-slate-200">
                  {liveBrief}
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

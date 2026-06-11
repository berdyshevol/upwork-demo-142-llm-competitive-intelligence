/**
 * Daily analyst brief, generated deterministically FROM the structured diff.
 * Every factual segment that contains a number is emitted as a "claim"
 * carrying the game key of its source diff row — the UI links each claim to
 * the row it came from ("every number traceable to source data").
 *
 * These are the PRECOMPUTED briefs shipped with the demo: no API key needed.
 */

import type { Diff } from "./diff";
import { slug } from "./data";

export interface BriefSegment {
  text: string;
  /** Present when the segment is a factual claim tied to a diff row. */
  gameKey?: string;
}

const spots = (n: number) => (n === 1 ? "1 spot" : `${n} spots`);

function joinClaims(
  out: BriefSegment[],
  claims: BriefSegment[],
  last = " and "
): void {
  claims.forEach((c, i) => {
    if (i > 0) out.push({ text: i === claims.length - 1 ? last : ", " });
    out.push(c);
  });
}

/** Plain-English daily brief as a list of text/claim segments. */
export function buildBriefSegments(
  operator: string,
  date: string,
  diff: Diff
): BriefSegment[] {
  const out: BriefSegment[] = [];
  const risers = diff.moves.filter((m) => m.to < m.from);
  const fallers = diff.moves.filter((m) => m.to > m.from);

  out.push({ text: `${operator} — daily movement, ${date}. ` });

  if (risers.length > 0) {
    out.push({ text: "Climbing: " });
    joinClaims(
      out,
      risers.map((m) => ({
        text: `${m.game} rose ${spots(m.from - m.to)} to #${m.to} (from #${m.from})`,
        gameKey: slug(m.game),
      }))
    );
    out.push({ text: ". " });
  }

  if (fallers.length > 0) {
    out.push({ text: "Losing ground: " });
    joinClaims(
      out,
      fallers.map((m) => ({
        text: `${m.game} slipped from #${m.from} to #${m.to}`,
        gameKey: slug(m.game),
      }))
    );
    out.push({ text: ". " });
  }

  if (diff.entries.length > 0) {
    out.push({ text: "New on the board: " });
    joinClaims(
      out,
      diff.entries.map((e) => ({
        text: `${e.game} entered the top 20 at #${e.position}`,
        gameKey: slug(e.game),
      }))
    );
    out.push({ text: ". " });
  }

  if (diff.exits.length > 0) {
    out.push({ text: "Out of the rankings: " });
    joinClaims(
      out,
      diff.exits.map((x) => ({
        text: `${x.game} dropped off (held #${x.position} yesterday)`,
        gameKey: slug(x.game),
      }))
    );
    out.push({ text: ". " });
  }

  if (diff.categoryChanges.length > 0) {
    out.push({ text: "Reclassified: " });
    joinClaims(
      out,
      diff.categoryChanges.map((c) => ({
        text: `${c.game} moved from ${c.from} to ${c.to}`,
        gameKey: slug(c.game),
      }))
    );
    out.push({ text: ". " });
  }

  const total =
    diff.moves.length + diff.entries.length + diff.exits.length;
  if (total === 0) {
    out.push({ text: "No ranking changes versus the previous day." });
  }

  return out;
}

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

/**
 * Deterministic brief used by the provider:"mock" sentinel — lets tests (and
 * offline demos) exercise the live-regeneration path without any LLM call.
 */
export function mockBrief(operator: string, date: string, diff: Diff): string {
  return `Mock brief (${operator}, ${date}): ${plural(
    diff.moves.length,
    "move",
    "moves"
  )}, ${plural(diff.entries.length, "entry", "entries")}, ${plural(
    diff.exits.length,
    "exit",
    "exits"
  )}.`;
}

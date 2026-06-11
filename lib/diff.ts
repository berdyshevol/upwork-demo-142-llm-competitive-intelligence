/**
 * Deterministic diff engine for daily ranking snapshots.
 * Pure TypeScript — no I/O, no randomness. Given the same two snapshots it
 * always returns the same structured change set, in the same order.
 */

export type Category = "slots" | "live" | "table" | "crash";

export interface SnapshotRow {
  operator: string;
  game: string;
  position: number;
  category: Category;
  provider: string;
}

export interface Move {
  game: string;
  from: number;
  to: number;
}

export interface Entry {
  game: string;
  position: number;
}

export interface Exit {
  game: string;
  /** Last known position before the game dropped out. */
  position: number;
}

export interface CategoryChange {
  game: string;
  from: Category;
  to: Category;
}

export interface Diff {
  moves: Move[];
  entries: Entry[];
  exits: Exit[];
  categoryChanges: CategoryChange[];
}

/**
 * Compares two snapshots (previous day vs current day) of one operator's
 * ranking and returns the structured changes.
 *
 * Ordering guarantees (for determinism):
 * - moves:    by |to - from| descending, then game name ascending
 * - entries:  by position ascending
 * - exits:    by last known position ascending
 * - categoryChanges: by game name ascending
 */
export function diffSnapshots(prev: SnapshotRow[], curr: SnapshotRow[]): Diff {
  const prevByGame = new Map(prev.map((r) => [r.game, r]));
  const currByGame = new Map(curr.map((r) => [r.game, r]));

  const moves: Move[] = [];
  const entries: Entry[] = [];
  const exits: Exit[] = [];
  const categoryChanges: CategoryChange[] = [];

  for (const row of curr) {
    const before = prevByGame.get(row.game);
    if (!before) {
      entries.push({ game: row.game, position: row.position });
      continue;
    }
    if (before.position !== row.position) {
      moves.push({ game: row.game, from: before.position, to: row.position });
    }
    if (before.category !== row.category) {
      categoryChanges.push({
        game: row.game,
        from: before.category,
        to: row.category,
      });
    }
  }

  for (const row of prev) {
    if (!currByGame.has(row.game)) {
      exits.push({ game: row.game, position: row.position });
    }
  }

  moves.sort(
    (a, b) =>
      Math.abs(b.to - b.from) - Math.abs(a.to - a.from) ||
      a.game.localeCompare(b.game)
  );
  entries.sort((a, b) => a.position - b.position);
  exits.sort((a, b) => a.position - b.position);
  categoryChanges.sort((a, b) => a.game.localeCompare(b.game));

  return { moves, entries, exits, categoryChanges };
}

/** Movement of a single game between two snapshots, for badge rendering. */
export type Movement =
  | { kind: "up"; delta: number }
  | { kind: "down"; delta: number }
  | { kind: "new" }
  | { kind: "same" };

export function movementFor(diff: Diff, game: string): Movement {
  const move = diff.moves.find((m) => m.game === game);
  if (move) {
    return move.to < move.from
      ? { kind: "up", delta: move.from - move.to }
      : { kind: "down", delta: move.to - move.from };
  }
  if (diff.entries.some((e) => e.game === game)) return { kind: "new" };
  return { kind: "same" };
}

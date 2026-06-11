import { describe, it, expect } from "vitest";
import { diffSnapshots, type SnapshotRow } from "../../lib/diff";

const row = (
  game: string,
  position: number,
  category: SnapshotRow["category"] = "slots",
  provider = "SpinWorks",
  operator = "BetOne"
): SnapshotRow => ({ operator, game, position, category, provider });

describe("diffSnapshots (fixtures)", () => {
  it("returns empty changes for identical snapshots", () => {
    const snap = [row("Alpha", 1), row("Beta", 2), row("Gamma", 3)];
    const diff = diffSnapshots(snap, snap);
    expect(diff).toEqual({
      moves: [],
      entries: [],
      exits: [],
      categoryChanges: [],
    });
  });

  it("detects position moves with from/to", () => {
    const prev = [row("Alpha", 1), row("Beta", 2), row("Gamma", 3)];
    const curr = [row("Beta", 1), row("Alpha", 2), row("Gamma", 3)];
    const diff = diffSnapshots(prev, curr);
    expect(diff.moves).toEqual([
      { game: "Alpha", from: 1, to: 2 },
      { game: "Beta", from: 2, to: 1 },
    ]);
    expect(diff.entries).toEqual([]);
    expect(diff.exits).toEqual([]);
  });

  it("detects entries (in curr, not in prev)", () => {
    const prev = [row("Alpha", 1), row("Beta", 2)];
    const curr = [row("Alpha", 1), row("Beta", 2), row("Newcomer", 3)];
    const diff = diffSnapshots(prev, curr);
    expect(diff.entries).toEqual([{ game: "Newcomer", position: 3 }]);
    expect(diff.moves).toEqual([]);
    expect(diff.exits).toEqual([]);
  });

  it("detects exits (in prev, not in curr) with last known position", () => {
    const prev = [row("Alpha", 1), row("Beta", 2), row("Oldtimer", 3)];
    const curr = [row("Alpha", 1), row("Beta", 2)];
    const diff = diffSnapshots(prev, curr);
    expect(diff.exits).toEqual([{ game: "Oldtimer", position: 3 }]);
    expect(diff.moves).toEqual([]);
    expect(diff.entries).toEqual([]);
  });

  it("detects category changes", () => {
    const prev = [row("Alpha", 1, "slots")];
    const curr = [row("Alpha", 1, "crash")];
    const diff = diffSnapshots(prev, curr);
    expect(diff.categoryChanges).toEqual([
      { game: "Alpha", from: "slots", to: "crash" },
    ]);
    expect(diff.moves).toEqual([]);
  });

  it("handles a combined move + entry + exit fixture", () => {
    const prev = [row("Alpha", 1), row("Beta", 2), row("Gamma", 3)];
    const curr = [row("Beta", 1), row("Alpha", 3), row("Delta", 2)];
    const diff = diffSnapshots(prev, curr);
    expect(diff.moves).toEqual([
      { game: "Alpha", from: 1, to: 3 },
      { game: "Beta", from: 2, to: 1 },
    ]);
    expect(diff.entries).toEqual([{ game: "Delta", position: 2 }]);
    expect(diff.exits).toEqual([{ game: "Gamma", position: 3 }]);
  });

  it("is deterministic: moves sorted by |delta| desc then game asc", () => {
    const prev = [
      row("Alpha", 1),
      row("Beta", 2),
      row("Gamma", 3),
      row("Delta", 4),
    ];
    const curr = [
      row("Gamma", 1),
      row("Alpha", 2),
      row("Beta", 3),
      row("Delta", 4),
    ];
    const diff = diffSnapshots(prev, curr);
    expect(diff.moves).toEqual([
      { game: "Gamma", from: 3, to: 1 },
      { game: "Alpha", from: 1, to: 2 },
      { game: "Beta", from: 2, to: 3 },
    ]);
  });
});

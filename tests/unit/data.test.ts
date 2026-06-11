import { describe, it, expect } from "vitest";
import { DATES, OPERATORS, getSnapshot, latestDiff } from "../../lib/data";

describe("seeded time-series data", () => {
  it("covers 2 operators and 7 daily snapshots", () => {
    expect(OPERATORS).toEqual(["BetOne", "LuckyPlay"]);
    expect(DATES).toEqual([
      "2026-06-05",
      "2026-06-06",
      "2026-06-07",
      "2026-06-08",
      "2026-06-09",
      "2026-06-10",
      "2026-06-11",
    ]);
  });

  it("every snapshot has 20 unique games with positions 1..20", () => {
    for (const operator of OPERATORS) {
      for (const date of DATES) {
        const snap = getSnapshot(operator, date);
        expect(snap).toHaveLength(20);
        const games = new Set(snap.map((r) => r.game));
        expect(games.size).toBe(20);
        const positions = snap.map((r) => r.position).sort((a, b) => a - b);
        expect(positions).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
        for (const r of snap) {
          expect(r.operator).toBe(operator);
          expect(["slots", "live", "table", "crash"]).toContain(r.category);
          expect(r.provider.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("rankings shift believably between consecutive days (some moves, few entries/exits)", () => {
    for (const operator of OPERATORS) {
      for (let i = 1; i < DATES.length; i++) {
        const diff = latestDiff(operator, DATES[i]);
        const total =
          diff.moves.length + diff.entries.length + diff.exits.length;
        expect(total).toBeGreaterThan(0); // something happens every day
        expect(diff.entries.length).toBeLessThanOrEqual(2);
        expect(diff.exits.length).toBeLessThanOrEqual(2);
      }
    }
  });

  it("BetOne 2026-06-11 diff matches the known seeded story", () => {
    const diff = latestDiff("BetOne", "2026-06-11");
    expect(diff.moves).toContainEqual({ game: "Golden Pharaoh", from: 5, to: 3 });
    expect(diff.moves).toContainEqual({ game: "Crash Rocket X", from: 2, to: 4 });
    expect(diff.entries).toEqual([{ game: "Sugar Rush Valley", position: 18 }]);
    expect(diff.exits).toEqual([{ game: "Plinko Master", position: 20 }]);
    expect(diff.moves).toHaveLength(5);
  });

  it("LuckyPlay 2026-06-11 diff matches the known seeded story", () => {
    const diff = latestDiff("LuckyPlay", "2026-06-11");
    expect(diff.moves).toContainEqual({ game: "Phoenix Rising", from: 10, to: 7 });
    expect(diff.entries).toEqual([{ game: "Turbo Plinko", position: 20 }]);
    expect(diff.exits).toEqual([{ game: "Craps Classic", position: 20 }]);
  });
});

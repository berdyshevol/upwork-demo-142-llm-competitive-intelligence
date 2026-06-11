/**
 * Seeded time-series mock data: 2 operators x 7 daily snapshots x top-20 games.
 * Fully deterministic — rankings are hand-scripted day by day so every diff,
 * badge and analyst brief is traceable to a known story.
 *
 * Production note: in the real system these snapshots come from a scraping
 * pipeline writing into a Postgres time-series table (see /schema).
 */

import { diffSnapshots, type Category, type Diff, type SnapshotRow } from "./diff";

export const OPERATORS = ["BetOne", "LuckyPlay"] as const;
export type Operator = (typeof OPERATORS)[number];

export const DATES = [
  "2026-06-05",
  "2026-06-06",
  "2026-06-07",
  "2026-06-08",
  "2026-06-09",
  "2026-06-10",
  "2026-06-11",
] as const;
export type SnapshotDate = (typeof DATES)[number];

export const LATEST_DATE: SnapshotDate = DATES[DATES.length - 1];

interface GameMeta {
  category: Category;
  provider: string;
}

/** Game catalog: invented titles and providers (NetEnt-like studios). */
const CATALOG: Record<string, GameMeta> = {
  // Shared / BetOne titles
  "Golden Pharaoh": { category: "slots", provider: "SpinWorks" },
  "Mega Spin Deluxe": { category: "slots", provider: "NetForge" },
  "Lightning Roulette Pro": { category: "live", provider: "LiveAxis" },
  "Crash Rocket X": { category: "crash", provider: "PixelPlay" },
  "Dragon's Vault": { category: "slots", provider: "NetForge" },
  "Blackjack Royale": { category: "table", provider: "CardCraft" },
  "Candy Cascade": { category: "slots", provider: "SpinWorks" },
  "Aviator Storm": { category: "crash", provider: "PixelPlay" },
  "Wolf Totem": { category: "slots", provider: "WildPeak" },
  "Baccarat Prime": { category: "table", provider: "CardCraft" },
  "Live Mega Wheel": { category: "live", provider: "LiveAxis" },
  "Neon Fruits 81": { category: "slots", provider: "RetroReel" },
  "Pirate's Plunder": { category: "slots", provider: "WildPeak" },
  "Halls of Valhalla": { category: "slots", provider: "MythosGaming" },
  "Texas Hold'em Live": { category: "live", provider: "LiveAxis" },
  "Book of Anubis": { category: "slots", provider: "MythosGaming" },
  "Roulette Imperial": { category: "table", provider: "CardCraft" },
  "Nova Gems": { category: "slots", provider: "RetroReel" },
  "Fishing Frenzy Gold": { category: "slots", provider: "WildPeak" },
  "Plinko Master": { category: "crash", provider: "PixelPlay" },
  "Sugar Rush Valley": { category: "slots", provider: "SpinWorks" },
  "Tycoon Live": { category: "live", provider: "LiveAxis" },
  // LuckyPlay-only titles
  "Imperial Dragon": { category: "slots", provider: "MythosGaming" },
  "Cosmic Cash": { category: "slots", provider: "RetroReel" },
  "Banana Blitz": { category: "slots", provider: "SpinWorks" },
  "Roulette Royale Live": { category: "live", provider: "LiveAxis" },
  "Jackpot Giants": { category: "slots", provider: "NetForge" },
  "Mines of Midas": { category: "crash", provider: "PixelPlay" },
  "Speed Baccarat": { category: "live", provider: "LiveAxis" },
  "Thunder Reels": { category: "slots", provider: "WildPeak" },
  "Caribbean Stud": { category: "table", provider: "CardCraft" },
  "Phoenix Rising": { category: "slots", provider: "MythosGaming" },
  "Lucky Clover 7s": { category: "slots", provider: "RetroReel" },
  "Andar Bahar Live": { category: "live", provider: "LiveAxis" },
  "Glacier Gold": { category: "slots", provider: "WildPeak" },
  "Craps Classic": { category: "table", provider: "CardCraft" },
  "Bounty Hunt": { category: "slots", provider: "WildPeak" },
  "Turbo Plinko": { category: "crash", provider: "PixelPlay" },
  "Desert Mirage": { category: "slots", provider: "MythosGaming" },
  "Salsa Spins": { category: "slots", provider: "SpinWorks" },
};

/**
 * Hand-scripted ranking orders, one array of 20 titles per operator per day.
 * Index 0 = position 1. Day-over-day edits are intentionally small:
 * a few position moves plus occasional single entries/exits.
 */
const RANKINGS: Record<Operator, Record<SnapshotDate, string[]>> = {
  BetOne: {
    "2026-06-05": [
      "Crash Rocket X", "Mega Spin Deluxe", "Lightning Roulette Pro", "Golden Pharaoh",
      "Dragon's Vault", "Blackjack Royale", "Candy Cascade", "Aviator Storm",
      "Wolf Totem", "Baccarat Prime", "Live Mega Wheel", "Neon Fruits 81",
      "Pirate's Plunder", "Halls of Valhalla", "Texas Hold'em Live", "Book of Anubis",
      "Roulette Imperial", "Nova Gems", "Fishing Frenzy Gold", "Plinko Master",
    ],
    "2026-06-06": [
      "Crash Rocket X", "Mega Spin Deluxe", "Golden Pharaoh", "Lightning Roulette Pro",
      "Dragon's Vault", "Blackjack Royale", "Candy Cascade", "Wolf Totem",
      "Aviator Storm", "Baccarat Prime", "Live Mega Wheel", "Neon Fruits 81",
      "Pirate's Plunder", "Halls of Valhalla", "Texas Hold'em Live", "Book of Anubis",
      "Nova Gems", "Roulette Imperial", "Fishing Frenzy Gold", "Plinko Master",
    ],
    "2026-06-07": [
      "Crash Rocket X", "Mega Spin Deluxe", "Golden Pharaoh", "Lightning Roulette Pro",
      "Candy Cascade", "Dragon's Vault", "Blackjack Royale", "Wolf Totem",
      "Aviator Storm", "Baccarat Prime", "Live Mega Wheel", "Neon Fruits 81",
      "Pirate's Plunder", "Halls of Valhalla", "Texas Hold'em Live", "Tycoon Live",
      "Nova Gems", "Roulette Imperial", "Fishing Frenzy Gold", "Plinko Master",
    ],
    "2026-06-08": [
      "Mega Spin Deluxe", "Crash Rocket X", "Golden Pharaoh", "Lightning Roulette Pro",
      "Candy Cascade", "Dragon's Vault", "Blackjack Royale", "Wolf Totem",
      "Aviator Storm", "Baccarat Prime", "Live Mega Wheel", "Halls of Valhalla",
      "Neon Fruits 81", "Pirate's Plunder", "Texas Hold'em Live", "Tycoon Live",
      "Nova Gems", "Roulette Imperial", "Fishing Frenzy Gold", "Plinko Master",
    ],
    "2026-06-09": [
      "Mega Spin Deluxe", "Crash Rocket X", "Lightning Roulette Pro", "Candy Cascade",
      "Golden Pharaoh", "Dragon's Vault", "Blackjack Royale", "Wolf Totem",
      "Aviator Storm", "Baccarat Prime", "Live Mega Wheel", "Halls of Valhalla",
      "Tycoon Live", "Neon Fruits 81", "Pirate's Plunder", "Texas Hold'em Live",
      "Nova Gems", "Roulette Imperial", "Fishing Frenzy Gold", "Plinko Master",
    ],
    "2026-06-10": [
      "Mega Spin Deluxe", "Crash Rocket X", "Lightning Roulette Pro", "Candy Cascade",
      "Golden Pharaoh", "Dragon's Vault", "Wolf Totem", "Blackjack Royale",
      "Aviator Storm", "Baccarat Prime", "Live Mega Wheel", "Halls of Valhalla",
      "Tycoon Live", "Neon Fruits 81", "Pirate's Plunder", "Texas Hold'em Live",
      "Nova Gems", "Roulette Imperial", "Book of Anubis", "Plinko Master",
    ],
    "2026-06-11": [
      "Mega Spin Deluxe", "Lightning Roulette Pro", "Golden Pharaoh", "Crash Rocket X",
      "Candy Cascade", "Dragon's Vault", "Wolf Totem", "Blackjack Royale",
      "Aviator Storm", "Baccarat Prime", "Live Mega Wheel", "Halls of Valhalla",
      "Tycoon Live", "Neon Fruits 81", "Pirate's Plunder", "Texas Hold'em Live",
      "Nova Gems", "Sugar Rush Valley", "Book of Anubis", "Roulette Imperial",
    ],
  },
  LuckyPlay: {
    "2026-06-05": [
      "Mega Spin Deluxe", "Crash Rocket X", "Golden Pharaoh", "Imperial Dragon",
      "Lightning Roulette Pro", "Cosmic Cash", "Banana Blitz", "Roulette Royale Live",
      "Jackpot Giants", "Mines of Midas", "Speed Baccarat", "Thunder Reels",
      "Caribbean Stud", "Phoenix Rising", "Lucky Clover 7s", "Andar Bahar Live",
      "Glacier Gold", "Craps Classic", "Bounty Hunt", "Turbo Plinko",
    ],
    "2026-06-06": [
      "Mega Spin Deluxe", "Crash Rocket X", "Imperial Dragon", "Golden Pharaoh",
      "Lightning Roulette Pro", "Cosmic Cash", "Banana Blitz", "Roulette Royale Live",
      "Jackpot Giants", "Mines of Midas", "Speed Baccarat", "Phoenix Rising",
      "Thunder Reels", "Caribbean Stud", "Lucky Clover 7s", "Andar Bahar Live",
      "Glacier Gold", "Craps Classic", "Bounty Hunt", "Turbo Plinko",
    ],
    "2026-06-07": [
      "Mega Spin Deluxe", "Crash Rocket X", "Imperial Dragon", "Golden Pharaoh",
      "Lightning Roulette Pro", "Cosmic Cash", "Banana Blitz", "Roulette Royale Live",
      "Mines of Midas", "Jackpot Giants", "Speed Baccarat", "Phoenix Rising",
      "Thunder Reels", "Caribbean Stud", "Lucky Clover 7s", "Andar Bahar Live",
      "Desert Mirage", "Glacier Gold", "Craps Classic", "Bounty Hunt",
    ],
    "2026-06-08": [
      "Mega Spin Deluxe", "Crash Rocket X", "Imperial Dragon", "Golden Pharaoh",
      "Lightning Roulette Pro", "Banana Blitz", "Cosmic Cash", "Roulette Royale Live",
      "Mines of Midas", "Phoenix Rising", "Jackpot Giants", "Speed Baccarat",
      "Thunder Reels", "Caribbean Stud", "Lucky Clover 7s", "Andar Bahar Live",
      "Desert Mirage", "Glacier Gold", "Craps Classic", "Bounty Hunt",
    ],
    "2026-06-09": [
      "Crash Rocket X", "Mega Spin Deluxe", "Imperial Dragon", "Golden Pharaoh",
      "Lightning Roulette Pro", "Banana Blitz", "Cosmic Cash", "Roulette Royale Live",
      "Mines of Midas", "Phoenix Rising", "Jackpot Giants", "Speed Baccarat",
      "Thunder Reels", "Caribbean Stud", "Desert Mirage", "Lucky Clover 7s",
      "Andar Bahar Live", "Glacier Gold", "Craps Classic", "Bounty Hunt",
    ],
    "2026-06-10": [
      "Crash Rocket X", "Imperial Dragon", "Mega Spin Deluxe", "Golden Pharaoh",
      "Lightning Roulette Pro", "Banana Blitz", "Cosmic Cash", "Roulette Royale Live",
      "Mines of Midas", "Phoenix Rising", "Jackpot Giants", "Speed Baccarat",
      "Thunder Reels", "Caribbean Stud", "Desert Mirage", "Lucky Clover 7s",
      "Andar Bahar Live", "Glacier Gold", "Salsa Spins", "Craps Classic",
    ],
    "2026-06-11": [
      "Crash Rocket X", "Imperial Dragon", "Mega Spin Deluxe", "Golden Pharaoh",
      "Banana Blitz", "Lightning Roulette Pro", "Phoenix Rising", "Cosmic Cash",
      "Roulette Royale Live", "Mines of Midas", "Jackpot Giants", "Speed Baccarat",
      "Thunder Reels", "Caribbean Stud", "Desert Mirage", "Lucky Clover 7s",
      "Andar Bahar Live", "Glacier Gold", "Salsa Spins", "Turbo Plinko",
    ],
  },
};

/** URL/DOM-safe key for a game title, shared by table rows and brief claims. */
export function slug(game: string): string {
  return game
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getSnapshot(operator: string, date: string): SnapshotRow[] {
  const order = RANKINGS[operator as Operator]?.[date as SnapshotDate];
  if (!order) throw new Error(`No snapshot for ${operator} on ${date}`);
  return order.map((game, i) => {
    const meta = CATALOG[game];
    if (!meta) throw new Error(`Game missing from catalog: ${game}`);
    return {
      operator,
      game,
      position: i + 1,
      category: meta.category,
      provider: meta.provider,
    };
  });
}

/** Diff of `date` vs the previous snapshot date. */
export function latestDiff(operator: string, date: string): Diff {
  const idx = DATES.indexOf(date as SnapshotDate);
  if (idx <= 0) throw new Error(`No previous day for ${date}`);
  return diffSnapshots(
    getSnapshot(operator, DATES[idx - 1]),
    getSnapshot(operator, date)
  );
}

export interface TrendPoint {
  date: SnapshotDate;
  position: number | null; // null = not ranked that day
}

/** Position of one game across all 7 days (null where unranked). */
export function trendFor(operator: string, game: string): TrendPoint[] {
  return DATES.map((date) => {
    const row = getSnapshot(operator, date).find((r) => r.game === game);
    return { date, position: row ? row.position : null };
  });
}

export function gameMeta(game: string): GameMeta {
  const meta = CATALOG[game];
  if (!meta) throw new Error(`Game missing from catalog: ${game}`);
  return meta;
}

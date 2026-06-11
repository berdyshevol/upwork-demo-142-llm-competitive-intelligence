import { test, expect } from "@playwright/test";

// Acceptance criterion 1: dashboard renders rankings for both operators via tabs.
test.describe("dashboard rankings", () => {
  test("renders BetOne rankings by default and LuckyPlay via tab switch", async ({
    page,
  }) => {
    await page.goto("/");

    // BetOne tab active by default
    const table = page.getByTestId("rankings-table");
    await expect(table).toBeVisible();
    await expect(table).toContainText("Dragon's Vault"); // BetOne-only title
    await expect(table).toContainText("Mega Spin Deluxe");

    // 20 ranked rows
    await expect(page.getByTestId("rank-row")).toHaveCount(20);

    // Switch to LuckyPlay
    await page.getByTestId("tab-LuckyPlay").click();
    await expect(table).toContainText("Imperial Dragon"); // LuckyPlay-only title
    await expect(table).not.toContainText("Dragon's Vault");
    await expect(page.getByTestId("rank-row")).toHaveCount(20);

    // And back
    await page.getByTestId("tab-BetOne").click();
    await expect(table).toContainText("Dragon's Vault");
  });

  // Acceptance criterion 2: movement badges show correct direction for known seeded cases.
  test("movement badges reflect seeded day-over-day changes", async ({
    page,
  }) => {
    await page.goto("/");

    // BetOne, 2026-06-11 vs 2026-06-10 (seeded):
    // Golden Pharaoh 5 -> 3 (up 2)
    const pharaoh = page.locator('tr[data-game-key="golden-pharaoh"]');
    await expect(pharaoh.getByTestId("movement-badge")).toHaveText("▲2");

    // Crash Rocket X 2 -> 4 (down 2)
    const rocket = page.locator('tr[data-game-key="crash-rocket-x"]');
    await expect(rocket.getByTestId("movement-badge")).toHaveText("▼2");

    // Sugar Rush Valley entered at 18
    const sugar = page.locator('tr[data-game-key="sugar-rush-valley"]');
    await expect(sugar.getByTestId("movement-badge")).toHaveText("NEW");

    // Mega Spin Deluxe held position 1
    const mega = page.locator('tr[data-game-key="mega-spin-deluxe"]');
    await expect(mega.getByTestId("movement-badge")).toHaveText("=");

    // LuckyPlay: Phoenix Rising 10 -> 7 (up 3)
    await page.getByTestId("tab-LuckyPlay").click();
    const phoenix = page.locator('tr[data-game-key="phoenix-rising"]');
    await expect(phoenix.getByTestId("movement-badge")).toHaveText("▲3");
  });

  // Acceptance criterion 3: trend chart renders after clicking a game.
  test("clicking a game opens a 7-day trend chart", async ({ page }) => {
    await page.goto("/");

    await page.locator('tr[data-game-key="golden-pharaoh"]').click();

    const panel = page.getByTestId("trend-panel");
    await expect(panel).toBeVisible();
    await expect(panel).toContainText("Golden Pharaoh");
    await expect(panel.getByTestId("trend-chart")).toBeVisible();
    // SVG line chart with one point per ranked day
    await expect(
      panel.getByTestId("trend-chart").locator("circle").first()
    ).toBeVisible();
  });
});

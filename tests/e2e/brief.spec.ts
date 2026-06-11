import { test, expect } from "@playwright/test";

// Acceptance criterion 5: daily brief renders precomputed text with NO API key.
test("daily AI brief renders precomputed analyst text without any API key", async ({
  page,
}) => {
  await page.goto("/");

  // No BYOK config present
  const byok = await page.evaluate(() => localStorage.getItem("byok"));
  expect(byok).toBeNull();

  const brief = page.getByTestId("brief-panel");
  await expect(brief).toBeVisible();
  // Brief is generated from the seeded diff for 2026-06-11 and must be accurate to it
  await expect(brief).toContainText("Golden Pharaoh");
  await expect(brief).toContainText("#3");
  await expect(brief.locator("[data-claim-target]").first()).toBeVisible();
});

// Acceptance criterion 6: hovering/clicking a brief claim highlights the linked diff row.
test("clicking a brief claim highlights the linked rankings row", async ({
  page,
}) => {
  await page.goto("/");

  const claim = page
    .getByTestId("brief-panel")
    .locator('[data-claim-target="golden-pharaoh"]')
    .first();
  await expect(claim).toBeVisible();

  const row = page.locator('tr[data-game-key="golden-pharaoh"]');
  await expect(row).not.toHaveAttribute("data-highlighted", "true");

  // Hover highlights…
  await claim.hover();
  await expect(row).toHaveAttribute("data-highlighted", "true");

  // …and click pins the highlight
  await claim.click();
  await expect(row).toHaveAttribute("data-highlighted", "true");
});

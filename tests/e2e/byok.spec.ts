import { test, expect } from "@playwright/test";

// Acceptance criterion 7: BYOK settings persist to localStorage and
// provider:"mock" returns the deterministic brief.
test.describe("BYOK settings and live regeneration", () => {
  test("without a key, regenerate shows the inline settings hint", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByTestId("byok-hint")).toContainText(
      "Choose a provider and paste your API key in Settings to enable live AI"
    );
  });

  test("settings dialog persists provider/key/model to localStorage.byok", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTestId("settings-button").click();
    const dialog = page.getByTestId("settings-dialog");
    await expect(dialog).toBeVisible();

    await dialog.getByTestId("provider-select").selectOption("anthropic");
    await dialog.getByTestId("model-select").selectOption("claude-sonnet-4-6");
    await dialog.getByTestId("api-key-input").fill("sk-ant-test-123");
    await dialog.getByTestId("settings-save").click();

    await expect(dialog).not.toBeVisible();

    const byok = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("byok") ?? "null")
    );
    expect(byok).toEqual({
      provider: "anthropic",
      apiKey: "sk-ant-test-123",
      model: "claude-sonnet-4-6",
    });

    // Settings survive a reload
    await page.reload();
    await page.getByTestId("settings-button").click();
    await expect(
      page.getByTestId("settings-dialog").getByTestId("api-key-input")
    ).toHaveValue("sk-ant-test-123");
  });

  test('provider:"mock" sentinel returns the deterministic brief', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        "byok",
        JSON.stringify({ provider: "mock", apiKey: "test-key", model: "mock-1" })
      );
    });
    await page.goto("/");

    await page.getByTestId("regenerate-brief").click();

    // Deterministic mock brief computed from the seeded BetOne 2026-06-11 diff:
    // 5 moves, 1 entry, 1 exit
    await expect(page.getByTestId("brief-panel")).toContainText(
      "Mock brief (BetOne, 2026-06-11): 5 moves, 1 entry, 1 exit."
    );
  });
});

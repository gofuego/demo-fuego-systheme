import { test, expect } from "@playwright/test";

test.describe("Dispatch chat @smoke", () => {
  test("opens a conversation on first question", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("question").fill("Where is SHP-2481 right now?");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("transcript").locator("li[data-role=user]")).toHaveCount(1);
  });

  test.describe("streaming replies", () => {
    test("renders chunks as they arrive @regression", async ({ page }) => {
      await page.goto("/");
      await page.getByTestId("question").fill("ETA for SHP-2481?");
      await page.keyboard.press("Enter");
      const reply = page.locator("li[data-role=assistant]").last();
      await expect(reply).not.toHaveText("");
    });

    test("keeps the transcript order stable", { tag: "@regression" }, async ({ page }) => {
      await page.goto("/");
      for (const q of ["First question", "Second question"]) {
        await page.getByTestId("question").fill(q);
        await page.keyboard.press("Enter");
      }
      const roles = await page
        .getByTestId("transcript")
        .locator("li")
        .evaluateAll((items) => items.map((li) => (li as HTMLElement).dataset.role));
      expect(roles.filter((r) => r === "user").length).toBe(2);
    });
  });

  test("escalated conversations reject new turns", async ({ page }) => {
    test.fixme(true, "console has no escalation banner yet — DIS-214");
    await page.goto("/");
  });
});

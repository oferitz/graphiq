import { expect, test } from "@playwright/test";

test.describe("GraphiQ Playground", () => {
  test("loads and shows the IDE", async ({ page }) => {
    await page.goto("/");
    // Brand name should be visible
    await expect(page.locator("text=graphiq")).toBeVisible();
  });

  test("shows sidebar buttons", async ({ page }) => {
    await page.goto("/");
    // Schema explorer and history buttons
    await expect(page.locator('[title="Schema Explorer"]')).toBeVisible();
    await expect(page.locator('[title="History"]')).toBeVisible();
  });

  test("shows toolbar with run and prettify buttons", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=Run")).toBeVisible();
    await expect(page.locator("text=Prettify")).toBeVisible();
  });

  test("has tab bar with at least one tab", async ({ page }) => {
    await page.goto("/");
    // Should have the gq-tabs class element
    await expect(page.locator(".gq-tabs")).toBeVisible();
  });

  test("shows plugin button", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[title="Query Info"]')).toBeVisible();
  });
});

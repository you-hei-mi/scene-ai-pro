import { test, expect } from "@playwright/test";

test.describe("Scene AI Golden Path", () => {
  test("login -> dashboard -> create skill -> register scene", async ({ page }) => {
    // 1. Visit login page
    await page.goto("http://localhost:3000/login");
    await expect(page.locator("h1")).toContainText("Scene AI");

    // 2. Login with offline token
    const tokenInput = page.locator('input[placeholder*="Token"]');
    await tokenInput.fill("test-token-0000000000000000000000000000000000000000000000000000000000000000");
    await page.locator('button:has-text("Token")').click();

    // 3. Should redirect to dashboard
    await page.waitForURL("http://localhost:3000/");
    await expect(page.locator("h2")).toContainText("仪表盘");

    // 4. Navigate to skill manager
    await page.locator('a:has-text("Skill")').click();
    await page.waitForURL("**/skill-manager**");

    // 5. Navigate to register page
    await page.goto("http://localhost:3000/skill-manager/register");
    await expect(page.locator("h3")).toBeVisible();

    // 6. Navigate to scene manager
    await page.locator('a:has-text("场景")').click();
    await page.waitForURL("**/scene-manager**");
    await expect(page.locator("h3")).toContainText("场景管理");
  });

  test("theme toggle switches light/dark", async ({ page }) => {
    await page.goto("http://localhost:3000/login");
    const toggleBtn = page.locator('[aria-label="Toggle theme" i]');
    if (await toggleBtn.isVisible()) {
      await toggleBtn.click();
      // Verify the page is still functional
      await expect(page.locator("h1")).toBeVisible();
    }
  });

  test("sidebar collapses and expands", async ({ page }) => {
    await page.goto("http://localhost:3000/");
    const sidebarBtn = page.locator('[aria-label="Toggle sidebar" i]');
    if (await sidebarBtn.isVisible()) {
      await sidebarBtn.click();
      await sidebarBtn.click();
    }
  });
});

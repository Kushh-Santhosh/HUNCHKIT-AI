// No login, research or prior project is needed.
import { test, expect } from "@playwright/test";
for (const width of [390, 820, 1440])
  test("URL first " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 880 });
    await page.goto("/studio");
    const url = page.getByLabel("Paste your website URL");
    await expect(url).toBeVisible();
    expect(
      (await page.getByRole("checkbox").boundingBox())?.width,
    ).toBeLessThan(30);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    if (process.env.REVIEW_DIR)
      await page.screenshot({
        caret: "initial",
        path: process.env.REVIEW_DIR + "/start" + width + ".png",
      });
    await url.fill("http://localhost:4179");
    await page.getByLabel("What is your startup about?").fill("Campus events");
    await page.getByRole("checkbox").press("Space");
    await page.getByRole("button", { name: "Test my website" }).press("Enter");
    await expect(page.getByText("Test complete", { exact: true })).toBeVisible({
      timeout: 30000,
    });
    await expect(page.locator(".visitors article")).toHaveCount(3);
    await expect(page.locator(".step img")).toHaveCount(6);
    await expect(
      page.getByRole("button", { name: "Copy fix prompt" }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Publish survey" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Kill my idea" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Run focus group" }).press("Enter");
    await expect(page.getByText(/I hear/)).toHaveCount(3);
    await page.reload();
    await expect(page.locator(".visitors article")).toHaveCount(3);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });

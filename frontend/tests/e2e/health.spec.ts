// Test real responses, then interrupt one request and recover.
import { test, expect } from "@playwright/test";
for (const width of [390, 820, 1440]) {
  test("health at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("status")).toContainText('{"status":"ok"}');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.route("**/api/health", (route) => route.abort(), { times: 1 });
    const retry = page.getByRole("button", { name: "Check again" });
    const box = await retry.boundingBox();
    if (!box) throw new Error("Retry button missing");
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.getByRole("status")).toContainText("Check failed");
    await retry.press("Enter");
    await expect(page.getByRole("status")).toContainText("Connected");
  });
}

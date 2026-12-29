// Exercise real cookies and project persistence.
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { test, expect } from "@playwright/test";
for (const width of [390, 820, 1440])
  test("studio " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/workspace");
    const email = crypto.randomUUID() + "@example.org";
    async function login(action: string) {
      await page.getByLabel("Email").fill(email);
      await page.getByLabel("Password").fill("test-only");
      await press(action);
    }
    async function press(name: string) {
      await page.getByRole("button", { name, exact: true }).press("Enter");
    }
    await expect(page.getByLabel("Email")).toBeVisible();
    if (process.env.REVIEW_DIR)
      await page.screenshot({
        path: process.env.REVIEW_DIR + "/account" + width + ".png",
        timeout: 5000,
      });
    await login("Create account");
    await page.getByLabel("title").fill("Campus");
    await page.getByLabel("problem").fill("Late registrations");
    await press("Create project");
    await expect(page.getByRole("heading", { name: "Campus" })).toBeVisible();
    await page.reload();
    await press("Campus");
    await press("Sign out");
    await login("Sign in");
    await press("Campus");
    await expect(page.getByLabel("Project name")).toHaveValue("Campus");
    await page.getByLabel("Founder source").fill("Signups close early");
    await press("Run research");
    await expect(page.getByText("Customer segments")).toBeVisible();
    await press("Generate personas");
    await page.getByLabel("Interview question").fill("Would you switch?");
    await press("Ask persona");
    await expect(page.getByText(/My priority/)).toBeVisible();
    {
      await page.getByLabel("I own this site").press("Space");
      await press("Run site test");
      for (const evidence of [
        "Horizontal overflow",
        "Demo pricing error",
        "Price below three screens",
        "missing.html",
      ])
        await expect(
          page.getByText(evidence, { exact: false }).first(),
        ).toBeVisible({ timeout: 45000 });
    }
    if (process.env.REVIEW_DIR) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: process.env.REVIEW_DIR + "/project" + width + ".png",
        timeout: 5000,
      });
    }
    await expect(
      page.getByText("Save screenshot", { exact: true }),
    ).toHaveCount(6);
    await press("Publish survey");
    const href = await page.getByText("Answer survey").getAttribute("href");
    const origin =
      "http://" + (process.env.TEST_SURVEY_IP || "127.0.0.1") + ":3100";
    expect(new URL(href!).origin).toBe(origin);
    for (const path of [
      "/studio",
      "/api/v1/projects",
      "/docs",
      "/api/health",
    ]) {
      const denied = await page.request.get(origin + path);
      expect(denied.status()).toBe(404);
    }
    const qr = page.locator("svg[role=img],article svg").first();
    const png = PNG.sync.read(await qr.screenshot({ timeout: 5000 }));
    const decoded = jsQR(
      new Uint8ClampedArray(png.data),
      png.width,
      png.height,
    );
    expect(Boolean(decoded && decoded.data === href)).toBe(true);
    const guest = await page
      .context()
      .browser()!
      .newPage({ viewport: { width, height: 900 } });
    await guest.goto(decoded!.data);
    await guest.getByRole("checkbox").press("Space");
    for (const select of await guest.getByRole("combobox").all())
      await select.selectOption("Yes");
    await guest.getByText("Submit answers").press("Enter");
    await expect(guest.getByText("Response saved")).toBeVisible();
    await guest.close();
    await expect(page.getByText("1 response collected")).toBeVisible();
    await press("Run focus group");
    await expect(page.getByText(/I hear/)).toHaveCount(3);
    await press("Kill my idea");
    await expect(page.getByText("What must be true")).toBeVisible();
    await press("Build report");
    await expect(page.getByText("Export Markdown")).toBeVisible();
    await expect(page.getByText(/Yes: 1\/1/).first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await expect(
      page.getByText(/Observed · pricing.html/).first(),
    ).toBeVisible();
    await press("Close survey");
    await expect(page.getByText("Answer survey")).toHaveCount(0);
    await page.getByText("Project settings").press("Enter");
    await press("Archive");
    await press("Campus · Archived");
    await page.getByText("Project settings").press("Enter");
    await press("Restore");
    await expect(
      page.getByRole("button", { name: "Campus", exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });

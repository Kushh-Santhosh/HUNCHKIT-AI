// Offline fixture origin. No request reaches a network socket.
import { chromium } from "@playwright/test";
import { appendFileSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
function progress(line) {
  if (process.argv[4]) appendFileSync(process.argv[4], line + "\n");
}
const root = "http://localhost:4179";
const files = ["index.html", "pricing.html", "signup.html"];
function guard(route) {
  const req = route.request(),
    url = new URL(req.url());
  if (url.origin !== root || !["GET", "HEAD"].includes(req.method()))
    return route.abort();
  const file = url.pathname.slice(1);
  return files.includes(file)
    ? route.fulfill({
        contentType: "text/html",
        body: readFileSync(new URL("../demo-site/" + file, import.meta.url)),
      })
    : route.fulfill({ status: 404, body: "Missing" });
}
const browser = await chromium.launch();
const issues = [],
  pages = [];
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      serviceWorkers: "block",
      acceptDownloads: false,
    });
    page.setDefaultTimeout(3000);
    await page.route("**/*", guard);
    let file;
    function issue(severity, evidence, fix) {
      issues.push({ file, width, severity, evidence, fix });
    }
    page.on("pageerror", (err) =>
      issue(
        "Blocker",
        err.message,
        "Repair the pricing script and add a page-load test.",
      ),
    );
    page.on("console", (m) => {
      if (m.type() === "error")
        issue("Major", m.text(), "Resolve the console error.");
    });
    page.on("requestfailed", (r) =>
      issue("Major", r.url(), "Check the failed resource."),
    );
    for (file of files) {
      await page.goto(root + "/" + file);
      await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
      const snapshot = await page.evaluate(async () => ({
        title: document.title,
        load: performance.getEntriesByType("navigation")[0].duration,
        links: Array.from(document.links, (a) => a.href),
        overflow: document.documentElement.scrollWidth > innerWidth,
        tiny: Array.from(document.querySelectorAll("a,button"))
          .filter((a) => a.offsetHeight < 24 || a.offsetWidth < 24)
          .map((a) => a.innerText),
        hidden:
          document.querySelector("#price")?.getBoundingClientRect().top >
          innerHeight * 3,
        violations: (
          await window.axe.run(document, {
            runOnly: [
              "document-title",
              "html-has-lang",
              "button-name",
              "link-name",
              "image-alt",
              "label",
              "region",
            ],
          })
        ).violations.map((v) => v.id),
      }));
      if (snapshot.overflow)
        issue(
          "Major",
          "Horizontal overflow",
          "Constrain the button to the viewport.",
        );
      if (snapshot.hidden)
        issue(
          "Minor",
          "Price below three screens",
          "Move the price next to the plan name.",
        );
      for (const item of snapshot.tiny)
        issue(
          "Minor",
          "Small tap target " + item,
          "Provide a 24px minimum target.",
        );
      for (const v of snapshot.violations)
        issue("Major", v, "Correct the accessibility violation.");
      for (const href of snapshot.links) {
        const status = await page.evaluate(
          async (url) => (await fetch(url, { method: "GET" })).status,
          href,
        );
        if (status >= 400)
          issue("Major", status + " " + href, "Fix the broken link.");
      }
      let image = "";
      try {
        image = (
          await page.screenshot({
            timeout: 3500,
            fullPage: true,
            mask: [page.locator("input,textarea")],
            type: "jpeg",
            quality: 45,
          })
        ).toString("base64");
      } catch {
        image = "";
      }
      progress("Observed · " + file + " · " + width + "px");
      pages.push({ file, width, image, ...snapshot });
    }
    await page.close();
  }
  const paths = [];
  for (let i = 0; i < Number(process.argv[2]); i++) {
    const page = await browser.newPage({
      serviceWorkers: "block",
      acceptDownloads: false,
    });
    await page.route("**/*", guard);
    await page.goto(root + "/index.html");
    const price = process.argv[3] === "Find price";
    await page
      .locator(price ? 'a[href="/pricing.html"]' : 'a[href="/signup.html"]')
      .press("Enter", { timeout: 2000 });
    await page.waitForURL(root + (price ? "/pricing.html" : "/signup.html"), {
      timeout: 2500,
    });
    const hidden = await page.evaluate(
      () =>
        document.querySelector("#price")?.getBoundingClientRect().top >
        innerHeight * 3,
    );
    progress("Simulated · Persona " + (i + 1) + " · " + process.argv[3]);
    paths.push({
      step: price
        ? "Pricing → " +
          (hidden ? "price below three screens" : "price visible")
        : "Join → stopped before submission",
      outcome: price ? (hidden ? "gave up" : "reached") : "blocked",
    });
    await page.close();
  }
  console.log(JSON.stringify({ pages, issues, paths }));
} finally {
  await browser.close();
}

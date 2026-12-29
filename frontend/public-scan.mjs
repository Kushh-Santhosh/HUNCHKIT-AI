// Render sanitized public HTML offline. Never navigate, fill or submit controls.
import { chromium } from "@playwright/test";
import { appendFileSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const source = JSON.parse(readFileSync(process.argv[2], "utf8"));
const browser = await chromium.launch();
const pages = [],
  issues = [],
  paths = [];
try {
  for (const doc of source) {
    const file = doc.url;
    if (doc.status !== 200) {
      issues.push({
        file,
        width: 390,
        severity: "Major",
        evidence: "HTTP " + doc.status,
        fix: "Check the public page link.",
      });
      continue;
    }
    for (const width of [390, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: 844 },
        serviceWorkers: "block",
        acceptDownloads: false,
        offline: true,
      });
      await page.route("**/*", (r) => r.abort());
      await page.setContent(
        "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'\">" +
          doc.html,
        { timeout: 5000 },
      );
      await page.evaluate(
        readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"),
      );
      const data = await page.evaluate(async () => ({
        title: document.title,
        overflow: document.documentElement.scrollWidth > innerWidth,
        tiny: [...document.querySelectorAll("a,button")].filter(
          (e) =>
            e.offsetWidth > 0 && (e.offsetWidth < 24 || e.offsetHeight < 24),
        ).length,
        violations: (
          await window.axe.run(document, {
            runOnly: [
              "document-title",
              "html-has-lang",
              "button-name",
              "link-name",
              "image-alt",
              "label",
            ],
          })
        ).violations.map((v) => v.id),
      }));
      function issue(severity, evidence, fix) {
        issues.push({ file, width, severity, evidence, fix });
      }
      if (data.overflow)
        issue(
          "Major",
          "Horizontal overflow in static snapshot",
          "Check layout at this width in a full browser.",
        );
      if (data.tiny)
        issue(
          "Minor",
          data.tiny + " small controls in static snapshot",
          "Review tap targets.",
        );
      for (const v of data.violations)
        issue(
          "Major",
          "Static accessibility: " + v,
          "Review this axe rule on the live page.",
        );
      const image = (
        await page.screenshot({
          type: "jpeg",
          quality: 45,
          timeout: 4000,
          mask: [page.locator("input,textarea,select")],
        })
      ).toString("base64");
      pages.push({ file, width, image, load: doc.load, ...data });
      appendFileSync(
        process.argv[3],
        "Observed · " + file + " · " + width + "px\n",
      );
      await page.close();
    }
  }
  for (let i = 0; i < Number(process.argv[4]); i++) {
    const found = source
      .flatMap((p) => p.labels)
      .find((s) => /price|pricing|plans/i.test(s));
    paths.push({
      step:
        process.argv[5] === "Join"
          ? "Stopped before registration"
          : found
            ? "Found public pricing link"
            : "No visible pricing link in snapshot",
      outcome: process.argv[5] === "Join" ? "blocked" : "stuck",
    });
  }
  console.log(JSON.stringify({ pages, issues, paths }));
} finally {
  await browser.close();
}

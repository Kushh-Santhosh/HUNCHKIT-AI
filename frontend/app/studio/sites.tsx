// Never allow arbitrary navigation from the demo.
import { useState } from "react";
import { api, Props } from "@/lib/api/client";
export default function Sites({ p, busy, act }: Props) {
  const [steps, feed] = useState<string[]>([]),
    [notice, notify] = useState("");
  if (!p.people) return null;
  const report = p.scan;
  const rows =
    report?.issues.map(
      (i) =>
        "Observed · " +
        i.severity +
        " · " +
        i.file +
        " at " +
        i.width +
        "px — " +
        i.evidence +
        ". " +
        i.fix +
        " Add a regression test.",
    ) || [];
  const walks =
    report?.walks.map(
      (w) =>
        "Simulated · " +
        w.name +
        " · " +
        w.goal +
        " · " +
        w.step +
        " · " +
        w.thought +
        " · " +
        w.outcome,
    ) || [];
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          feed(["Starting isolated Chromium…"]);
          const timer = setInterval(
            () =>
              api<string[]>("projects/" + p.id + "/scan-progress")
                .then((lines) => {
                  if (lines.length) feed(lines);
                })
                .catch(() =>
                  notify("Progress unavailable. Waiting for the final report."),
                ),
            500,
          );
          act("scan", {
            url: f.get("url"),
            permission: true,
            count: Number(f.get("count")),
            goal: f.get("goal"),
          }).finally(() => {
            clearInterval(timer);
            feed([]);
          });
        }}
      >
        <h2>Persona site test</h2>
        <p>
          Up to three public pages, read-only. External snapshots omit scripts,
          forms and remote images. Layout can differ from the live site.
        </p>
        <label>
          Public HTTPS page or local demo
          <input
            type="url"
            name="url"
            required
            defaultValue="http://localhost:4179"
            onChange={(e) => {
              const c = e.currentTarget.form?.querySelector(
                "input[type=checkbox]",
              );
              if (c instanceof HTMLInputElement) c.checked = false;
            }}
          />
        </label>
        <label>
          <input style={{ width: 20 }} type="checkbox" required />I own this
          site or have permission to test it
        </label>
        <label>
          Goal
          <select name="goal">
            <option>Find price</option>
            <option>Join</option>
          </select>
        </label>
        <label>
          Personas
          <select name="count">
            <option>1</option>
            <option>2</option>
            <option>3</option>
          </select>
        </label>
        <button disabled={busy}>Run site test</button>
      </form>
      {steps.length > 0 && (
        <ol aria-live="polite">
          {steps.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      )}
      {notice && <p role="status">{notice}</p>}
      {report && (
        <article>
          <h2>Site findings</h2>
          {report.ai_error && (
            <p role="alert">Walkthrough unavailable. {report.ai_error}</p>
          )}
          <p>
            Automated checks cover only part of accessibility. Simulated
            reactions need real user testing.
          </p>
          {rows.map((row, i) => (
            <div className="finding" key={i}>
              {row}
              <button
                onClick={() =>
                  navigator.clipboard
                    .writeText(row)
                    .then(() => notify("Fix prompt copied"))
                    .catch(() =>
                      notify("Select the fix text and copy manually."),
                    )
                }
              >
                Copy fix prompt
              </button>
            </div>
          ))}
          {walks.map((row, i) => (
            <p key={i}>{row}</p>
          ))}
          {report.pages.map((page) => (
            <details key={page.file + page.width}>
              <summary>
                {page.file} · {page.width}px · {Math.round(page.load)} ms
              </summary>
              {page.image ? (
                <a
                  download={page.file + "-" + page.width + ".jpg"}
                  href={"data:image/jpeg;base64," + page.image}
                >
                  Save screenshot
                </a>
              ) : (
                "Capture unavailable"
              )}
            </details>
          ))}
          <a
            download="site.md"
            href={
              "data:text/markdown;charset=utf-8," +
              encodeURIComponent(
                [
                  "Technical findings are observed. Simulated reactions require real user testing.",
                  ...rows,
                  ...walks,
                ].join("\n\n"),
              )
            }
          >
            Download findings
          </a>
        </article>
      )}
    </>
  );
}

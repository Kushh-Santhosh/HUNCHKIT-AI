// Never allow arbitrary navigation from the demo.
import { Props } from "@/lib/api/client";
export default function Sites({ p, busy, act }: Props) {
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
          act("scan", {
            url: "http://localhost:4179",
            permission: true,
            count: Number(f.get("count")),
            goal: f.get("goal"),
          });
        }}
      >
        <h2>Persona site test</h2>
        <p>Offline localhost demo · 3 pages · read-only</p>
        <label>
          <input style={{ width: 20 }} type="checkbox" required />I own this
          demo or have permission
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
        <button disabled={busy}>Test demo site</button>
      </form>
      {report && (
        <article>
          <h2>Site findings</h2>
          <p>
            Automated checks cover only part of accessibility. Simulated
            reactions need real user testing.
          </p>
          {rows.map((row, i) => (
            <div key={i}>
              {row}
              <button onClick={() => navigator.clipboard.writeText(row)}>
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
                  download={page.file + ".jpg"}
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
              encodeURIComponent([...rows, ...walks].join("\n\n"))
            }
          >
            Download findings
          </a>
        </article>
      )}
    </>
  );
}
